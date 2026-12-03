import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  Firestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from '@angular/fire/firestore';

export interface PlayerData {
  username: string;
  info: {
    name: string;
    height: string;
    age: number;
    weight: string;
    position: string;
  };
  physical: {
    speed: number;
    stamina: number;
    strength: number;
    jump: number;
  };
  gameStats: {
    pointsPerGame: number;
    rebounds: number;
    assists: number;
    blocks: number;
    shootingPercentage: string;
    firePower: number;
  };
  trophies: number;
}

const POSITIONS = ['Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'];
const HEIGHT_STR = ["6'0\"", "6'1\"", "6'2\"", "6'3\"", "6'4\"", "6'5\"", "6'6\"", "6'7\"", "6'8\"", "6'10\"", "7'0\""];

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randFloat(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 10) / 10;
}

@Injectable({ providedIn: 'root' })
export class PlayerService {
  private http = inject(HttpClient);
  private firestore = inject(Firestore);

  private col() {
    return collection(this.firestore, 'players');
  }

  async getByUsername(username: string): Promise<PlayerData | undefined> {
    const snap = await getDoc(doc(this.col(), username.toLowerCase()));
    return snap.exists() ? (snap.data() as PlayerData) : undefined;
  }

  async getAll(): Promise<PlayerData[]> {
    const snap = await getDocs(this.col());
    return snap.docs.map(d => d.data() as PlayerData);
  }

  /**
   * Загружает players.json в Firestore (upsert по username).
   * Трофеи из JSON записываются только если в Firebase их ещё нет.
   */
  importFromJson(): Promise<void> {
    return new Promise((resolve) => {
      this.http.get<PlayerData[]>('/data/players.json').subscribe({
        next: async (jsonPlayers) => {
          for (const jp of jsonPlayers) {
            const ref = doc(this.col(), jp.username.toLowerCase());
            const existing = await getDoc(ref);
            const hasExistingTrophies = existing.exists() && existing.data()['trophies'] !== undefined;
            const dataToWrite = hasExistingTrophies
              ? (({ trophies, ...rest }) => rest)(jp)
              : jp;
            await setDoc(ref, dataToWrite, { merge: true });
          }
          resolve();
        },
        error: () => resolve(),
      });
    });
  }

  /**
   * Если у username ещё нет профиля — генерирует случайные характеристики и сохраняет в Firestore.
   */
  async ensurePlayer(username: string): Promise<PlayerData> {
    const existing = await this.getByUsername(username);
    if (existing) {
      if (existing.trophies === undefined) {
        const trophies = rand(100, 1000);
        await setDoc(doc(this.col(), username.toLowerCase()), { trophies }, { merge: true });
        return { ...existing, trophies };
      }
      return existing;
    }

    const posIdx = rand(0, 4);
    const heightIdx = rand(0, 10);
    const speed = rand(55, 98);
    const stamina = rand(60, 95);
    const strength = rand(55, 95);
    const jump = rand(60, 97);
    const ppg = randFloat(8.0, 28.0);
    const reb = randFloat(1.5, 14.0);
    const ast = randFloat(1.0, 11.0);
    const blk = randFloat(0.1, 4.5);
    const shoot = rand(36, 65);
    const firePower = Math.round((speed + stamina + strength + jump) / 4 * 0.6 + rand(20, 40));

    const player: PlayerData = {
      username,
      info: {
        name: username.charAt(0).toUpperCase() + username.slice(1),
        height: HEIGHT_STR[heightIdx],
        age: rand(18, 32),
        weight: `${rand(165, 260)} lbs`,
        position: POSITIONS[posIdx],
      },
      physical: { speed, stamina, strength, jump },
      gameStats: {
        pointsPerGame: ppg,
        rebounds: reb,
        assists: ast,
        blocks: blk,
        shootingPercentage: `${shoot}%`,
        firePower: Math.min(firePower, 99),
      },
      trophies: rand(0, 5),
    };

    await setDoc(doc(this.col(), username.toLowerCase()), player);
    return player;
  }
}

