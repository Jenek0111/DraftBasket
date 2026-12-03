import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TeamService } from '../../../teams/services/team.service';
import { PlayerService, PlayerData } from '../../../auth/services/player.service';
import { AuthService } from '../../../auth/services/auth.service';
import { Firestore, doc, getDoc, getDocs, collection, setDoc, addDoc } from '@angular/fire/firestore';
import { TeamMatchupComponent, MatchupTeam } from '../../components/team-matchup/team-matchup';
import { TeamCompatibilityComponent, CompatibilityData } from '../../components/team-compatibility/team-compatibility';
import { KeyPlayersComponent, KeyPlayerPair } from '../../components/key-players/key-players';

@Component({
  selector: 'app-draft',
  imports: [TeamMatchupComponent, TeamCompatibilityComponent, KeyPlayersComponent, RouterLink],
  templateUrl: './draft.html',
  styleUrl: './draft.scss',
})
export class DraftPage implements OnInit {
  private teamService = inject(TeamService);
  private playerService = inject(PlayerService);
  private authService = inject(AuthService);

  private firestore = inject(Firestore);

  teamA = signal<MatchupTeam | null>(null);
  teamB = signal<MatchupTeam | null>(null);
  compatibility = signal<CompatibilityData | null>(null);
  keyPairs = signal<KeyPlayerPair[]>([]);
  draftChatId = signal<string>('');

  ngOnInit(): void {
    this.playerService.importFromJson().then(() => {
      this.teamService.importFromJson().then(() => {
        this.teamService.calculateRatings().then(() => {
          this.buildMatchup();
        });
      });
    });
  }

  private async getPlayerMap(): Promise<Map<string, PlayerData>> {
    const map = new Map<string, PlayerData>();
    const players = await this.playerService.getAll();
    players.forEach(p => map.set(p.username, p));
    return map;
  }

  private async buildMatchup(): Promise<void> {
    const teams = await this.teamService.getAll();
    if (teams.length === 0) return;

    const playerMap = await this.getPlayerMap();

    // Load user profiles (nickname + avatarUrl) from Firestore
    const userSnaps = await getDocs(collection(this.firestore, 'users'));
    const userProfiles = new Map<string, { nickname: string; avatarUrl: string }>();
    userSnaps.forEach(d => {
      const data = d.data();
      userProfiles.set(d.id, { nickname: data['nickname'] ?? '', avatarUrl: data['avatarUrl'] ?? '' });
    });

    const padSlots = (ids: string[]) => {
      const filled = ids.map(id => {
        const p = playerMap.get(id);
        if (!p) return null;
        const profile = userProfiles.get(id.toLowerCase()) ?? { nickname: '', avatarUrl: '' };
        return {
          username: p.username,
          name: p.info.name,
          displayName: profile.nickname || p.username,
          avatarUrl: profile.avatarUrl,
        };
      });
      while (filled.length < 5) filled.push(null);
      return filled.slice(0, 5);
    };

    // Determine Team A: team the current user belongs to
    const username = this.authService.getCurrentUsername();

    const a = teams.find(t => username && t.memberIds.includes(username)) ?? teams[0];

    // Determine Team B: opponent chosen on /find-opponents page
    let opponentId: string | null = null;
    if (username) {
      const snap = await getDoc(doc(this.firestore, 'users', username));
      opponentId = snap.exists() ? (snap.data()['opponentTeamId'] ?? null) : null;
    }
    const b = (opponentId ? teams.find(t => t.id === opponentId) : undefined)
      ?? teams.find(t => t.id !== a.id)
      ?? a;

    this.teamA.set({ label: a.name, rating: a.rating, slots: padSlots(a.memberIds) });
    this.teamB.set({ label: b.name, rating: b.rating, slots: padSlots(b.memberIds) });

    // Create / refresh draft chat between these two teams
    const chatId = [a.id, b.id].sort().join('_');
    const chatRef = doc(this.firestore, 'draftChats', chatId);
    const existing = await getDoc(chatRef);
    if (!existing.exists()) {
      await setDoc(chatRef, {
        team1Id: a.id,
        team2Id: b.id,
        team1Name: a.name,
        team2Name: b.name,
        createdAt: Date.now(),
        expiresAt: Date.now() + 8 * 24 * 60 * 60 * 1000,
      });

      // Notify opponent's team chat
      const now = Date.now();
      await addDoc(collection(this.firestore, `chats/${b.id}/messages`), {
        text: `⚔️ Your team has been challenged to a match by ${a.name}! Check the draft page.`,
        username: 'system',
        nickname: 'BasketDraft',
        timestamp: now,
        expiresAt: now + 8 * 24 * 60 * 60 * 1000,
      });
    }
    this.draftChatId.set(chatId);

    // Get real PlayerData arrays for each team
    const playersA = a.memberIds.map(id => playerMap.get(id)).filter((p): p is PlayerData => p !== undefined);
    const playersB = b.memberIds.map(id => playerMap.get(id)).filter((p): p is PlayerData => p !== undefined);

    this.buildCompatibility(a.rating, b.rating, playersA, playersB);
    this.buildKeyPairs(playersA, playersB, userProfiles);
  }

  private avg(nums: number[]): number {
    return nums.length ? nums.reduce((s, v) => s + v, 0) / nums.length : 0;
  }

  private buildCompatibility(ratingA: number, ratingB: number, pA: PlayerData[], pB: PlayerData[]): void {
    // Absolute scale — each value is % of theoretical max, independent of opponent

    // Defense = (avg strength + avg blocks×8) / 140 × 100
    // Max: strength≈100, blocks≈5 → 100+40=140
    const defA = pA.length ? Math.round(Math.min((this.avg(pA.map(p => p.physical.strength)) + this.avg(pA.map(p => p.gameStats.blocks)) * 8) / 140 * 100, 100)) : 0;
    const defB = pB.length ? Math.round(Math.min((this.avg(pB.map(p => p.physical.strength)) + this.avg(pB.map(p => p.gameStats.blocks)) * 8) / 140 * 100, 100)) : 0;

    // Offense = avg(PPG) / 35 × 100
    // Max PPG ≈ 35
    const offA = pA.length ? Math.round(Math.min(this.avg(pA.map(p => p.gameStats.pointsPerGame)) / 35 * 100, 100)) : 0;
    const offB = pB.length ? Math.round(Math.min(this.avg(pB.map(p => p.gameStats.pointsPerGame)) / 35 * 100, 100)) : 0;

    // Synergy = (avg stamina + avg speed) / 2  — already 0–100 scale
    const synA = pA.length ? Math.round((this.avg(pA.map(p => p.physical.stamina)) + this.avg(pA.map(p => p.physical.speed))) / 2) : 0;
    const synB = pB.length ? Math.round((this.avg(pB.map(p => p.physical.stamina)) + this.avg(pB.map(p => p.physical.speed))) / 2) : 0;

    // Overall score: weighted sum of rating + defense + offense + synergy
    const sA = Math.round(((ratingA * 0.4) + (defA * 0.2) + (offA * 0.25) + (synA * 0.15)) * 10) / 10;
    const sB = Math.round(((ratingB * 0.4) + (defB * 0.2) + (offB * 0.25) + (synB * 0.15)) * 10) / 10;
    const winRate = sA + sB > 0 ? Math.round((sA / (sA + sB)) * 100) : 50;

    this.compatibility.set({
      scoreA: sA,
      scoreB: sB,
      bars: [
        { label: 'Defense Strength', valueA: defA, valueB: defB },
        { label: 'Offense Power',    valueA: offA, valueB: offB },
        { label: 'Team Synergy',     valueA: synA, valueB: synB, isSynergy: true },
      ],
      winRate,
    });
  }

  private shuffle<T>(arr: T[]): T[] {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  private buildKeyPairs(pA: PlayerData[], pB: PlayerData[], userProfiles: Map<string, { nickname: string; avatarUrl: string }>): void {
    const scorePlayer = (p: PlayerData) => p.gameStats.pointsPerGame + p.gameStats.rebounds + p.gameStats.assists;
    if (pA.length === 0 && pB.length === 0) return;

    // Randomly pick 2 from each team
    const poolA = this.shuffle(pA).slice(0, 2);
    const poolB = this.shuffle(pB).slice(0, 2);
    const count = Math.min(Math.max(poolA.length, poolB.length), 2);

    const pairs: KeyPlayerPair[] = [];
    for (let i = 0; i < count; i++) {
      const pa = poolA[i] ?? poolA[0];
      const pb = poolB[i] ?? poolB[0];
      if (!pa && !pb) continue;

      const sa = pa ? scorePlayer(pa) : 0;
      const sb = pb ? scorePlayer(pb) : 0;

      pairs.push({
        playerA: pa
          ? { name: userProfiles.get(pa.username.toLowerCase())?.nickname || pa.username, ppg: pa.gameStats.pointsPerGame, rebounds: pa.gameStats.rebounds, blocks: pa.gameStats.blocks, advantage: sa >= sb ? 'up' : 'down' }
          : { name: '—', ppg: 0, rebounds: 0, blocks: 0, advantage: 'down' },
        playerB: pb
          ? { name: userProfiles.get(pb.username.toLowerCase())?.nickname || pb.username, ppg: pb.gameStats.pointsPerGame, rebounds: pb.gameStats.rebounds, blocks: pb.gameStats.blocks, advantage: sb >= sa ? 'up' : 'down' }
          : { name: '—', ppg: 0, rebounds: 0, blocks: 0, advantage: 'down' },
      });
    }
    this.keyPairs.set(pairs);
  }
}
