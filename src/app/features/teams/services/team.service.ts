import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  Firestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
} from '@angular/fire/firestore';
import {
  Storage,
  ref,
  uploadBytes,
  getDownloadURL,
} from '@angular/fire/storage';
import { PlayerService } from '../../auth/services/player.service';

export interface Team {
  id: string;
  name: string;
  tag: string;
  avatar: string;
  description: string;
  location: string;
  rating: number;
  maxMembers: number;
  memberIds: string[];  // usernames
  score: number;
  createdBy: string;   // username of creator
  createdAt: number;   // timestamp
}

@Injectable({ providedIn: 'root' })
export class TeamService {
  private http = inject(HttpClient);
  private firestore = inject(Firestore);
  private storage = inject(Storage);
  private playerService = inject(PlayerService);

  private col() {
    return collection(this.firestore, 'teams');
  }

  async getAll(): Promise<Team[]> {
    const snap = await getDocs(this.col());
    return snap.docs.map(d => d.data() as Team);
  }

  async getById(id: string): Promise<Team | undefined> {
    const snap = await getDoc(doc(this.col(), id));
    return snap.exists() ? (snap.data() as Team) : undefined;
  }

  async create(data: Omit<Team, 'id' | 'createdAt'>): Promise<Team> {
    const team: Team = { ...data, id: crypto.randomUUID(), createdAt: Date.now() };
    await setDoc(doc(this.col(), team.id), team);
    return team;
  }

  async update(id: string, changes: Partial<Omit<Team, 'id' | 'createdAt'>>): Promise<Team | null> {
    const ref = doc(this.col(), id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    await updateDoc(ref, changes as any);
    return { ...(snap.data() as Team), ...changes };
  }

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(this.col(), id));
  }

  async join(teamId: string, username: string): Promise<boolean> {
    const team = await this.getById(teamId);
    if (!team) return false;
    if (team.memberIds.length >= team.maxMembers) return false;
    if (team.memberIds.includes(username)) return false;
    const memberIds = [...team.memberIds, username];
    await updateDoc(doc(this.col(), teamId), { memberIds });
    await this.updateTeamScore(teamId, memberIds);
    return true;
  }

  async leave(teamId: string, username: string): Promise<void> {
    const team = await this.getById(teamId);
    if (!team) return;
    const memberIds = team.memberIds.filter(m => m !== username);
    await updateDoc(doc(this.col(), teamId), { memberIds });
    await this.updateTeamScore(teamId, memberIds);
  }

  private async updateTeamScore(teamId: string, memberIds: string[]): Promise<void> {
    const players = await this.playerService.getAll();
    const playerMap = new Map(players.map(p => [p.username.toLowerCase(), p]));
    const totalTrophies = memberIds
      .map(id => playerMap.get(id.toLowerCase()))
      .filter(Boolean)
      .reduce((sum, p) => sum + (p!.trophies ?? 0), 0);
    await updateDoc(doc(this.col(), teamId), { score: totalTrophies });
  }

  /**
   * Загружает команды из /data/teams.json в Firestore — только если коллекция пуста.
   * Изображения загружаются в Firebase Storage, avatar заменяется на download URL.
   */
  importFromJson(): Promise<number> {
    return new Promise((resolve) => {
      this.http.get<Team[]>('/data/teams.json').subscribe({
        next: async (jsonTeams) => {
          const existing = await this.getAll();
          if (existing.length > 0) {
            // Данные уже есть в Firestore — не перезаписываем
            resolve(0);
            return;
          }
          for (const jsonTeam of jsonTeams) {
            const avatarUrl = await this.uploadImageToStorage(jsonTeam.avatar);
            await setDoc(doc(this.col(), jsonTeam.id), {
              ...jsonTeam,
              avatar: avatarUrl,
            });
          }
          resolve(jsonTeams.length);
        },
        error: () => resolve(0),
      });
    });
  }

  /**
   * Загружает локальное изображение в Firebase Storage и возвращает download URL.
   * Если загрузка не удалась — возвращает оригинальный путь.
   */
  private async uploadImageToStorage(localPath: string): Promise<string> {
    try {
      const blob = await fetch(localPath).then(r => r.blob());
      const filename = localPath.split('/').pop() ?? 'avatar.png';
      const storageRef = ref(this.storage, `team-avatars/${filename}`);
      await uploadBytes(storageRef, blob);
      return await getDownloadURL(storageRef);
    } catch {
      return localPath; // fallback to local path
    }
  }

  private calcPlayerScore(p: any): number {
    const phys = p.physical ?? {};
    const gs = p.gameStats ?? {};

    const physical =
      (phys.speed    ?? 0) * 0.30 +
      (phys.stamina  ?? 0) * 0.25 +
      (phys.strength ?? 0) * 0.20 +
      (phys.jump     ?? 0) * 0.25;

    const ppgN  = Math.min((gs.pointsPerGame ?? 0) / 35,  1) * 100;
    const rebN  = Math.min((gs.rebounds      ?? 0) / 15,  1) * 100;
    const astN  = Math.min((gs.assists       ?? 0) / 12,  1) * 100;
    const blkN  = Math.min((gs.blocks        ?? 0) / 5,   1) * 100;
    const shotRaw = parseFloat(String(gs.shootingPercentage ?? '0').replace('%', ''));
    const shotN = Math.min(shotRaw / 65, 1) * 100;

    const game = ppgN * 0.30 + rebN * 0.20 + astN * 0.20 + blkN * 0.15 + shotN * 0.15;
    return physical * 0.35 + game * 0.35 + (gs.firePower ?? 0) * 0.30;
  }

  /**
   * Пересчитывает рейтинг каждой команды по данным игроков из Firestore.
   */
  async calculateRatings(): Promise<void> {
    const players = await this.playerService.getAll();
    const playerMap = new Map(players.map(p => [p.username, p]));
    const teams = await this.getAll();

    for (const team of teams) {
      const scores = team.memberIds
        .map(id => playerMap.get(id))
        .filter(Boolean)
        .map((p: any) => this.calcPlayerScore(p));

      if (scores.length > 0) {
        const avg = scores.reduce((a: number, b: number) => a + b, 0) / scores.length;
        await updateDoc(doc(this.col(), team.id), { rating: Math.round(Math.min(avg, 100)) });
      }
    }
  }

  /**
   * Пересчитывает score каждой команды как сумму трофеев игроков из Firestore.
   */
  async calculateTeamScores(): Promise<void> {
    const players = await this.playerService.getAll();
    const playerMap = new Map(players.map(p => [p.username.toLowerCase(), p]));
    const teams = await this.getAll();

    for (const team of teams) {
      const totalTrophies = team.memberIds
        .map(id => playerMap.get(id.toLowerCase()))
        .filter(Boolean)
        .reduce((sum, p) => sum + (p!.trophies ?? 0), 0);

      await updateDoc(doc(this.col(), team.id), { score: totalTrophies });
    }
  }
}
