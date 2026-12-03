import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';
import { TeamService, Team } from '../../services/team.service';
import { Firestore, collection, getDocs } from '@angular/fire/firestore';

interface MemberRow {
  index: number;
  username: string;
  displayName: string;
  avatarUrl: string;
}

const SLOT_COLORS = ['#F26605', '#6B6B6B', '#8B6914', '#5A5A7A', '#4A6A5A', '#3A5A8A', '#7A3A5A'];

@Component({
  selector: 'app-my-team',
  imports: [],
  templateUrl: './my-team.html',
  styleUrl: './my-team.scss',
})
export class MyTeamPage implements OnInit {
  private authService = inject(AuthService);
  private teamService = inject(TeamService);
  private firestore = inject(Firestore);
  private router = inject(Router);

  team = signal<Team | null>(null);
  members = signal<MemberRow[]>([]);
  loading = signal(true);

  slotColor(index: number): string {
    return SLOT_COLORS[index] ?? '#5A5A7A';
  }

  numBgColor(index: number): string {
    switch (index) {
      case 1: return 'rgba(255, 217, 0, 0.77)';
      case 2: return 'rgba(192, 192, 192, 0.8)';
      case 3: return 'rgba(205, 128, 50, 0.79)';
      default: return 'rgba(107, 107, 107, 0.79)';
    }
  }

  numColor(index: number): string {
    switch (index) {
      case 1: return '#A07800';
      case 2: return '#707070';
      case 3: return '#7A4010';
      default: return '#3A3A3A';
    }
  }

  async ngOnInit(): Promise<void> {
    const username = this.authService.getCurrentUsername();
    if (!username) { this.router.navigate(['/login']); return; }

    const all = await this.teamService.getAll();
    const myTeam = all.find(t => t.memberIds.includes(username)) ?? null;
    this.team.set(myTeam);

    if (!myTeam) { this.loading.set(false); return; }

    // Load user profiles for nicknames + avatars
    const snap = await getDocs(collection(this.firestore, 'users'));
    const profiles = new Map<string, { displayName: string; avatarUrl: string }>();
    snap.forEach(d => {
      const data = d.data();
      profiles.set(d.id, {
        displayName: data['nickname'] || d.id,
        avatarUrl: data['avatarUrl'] ?? '',
      });
    });

    this.members.set(
      myTeam.memberIds.map((id, i) => {
        const p = profiles.get(id.toLowerCase()) ?? { displayName: id, avatarUrl: '' };
        return { index: i + 1, username: id, displayName: p.displayName, avatarUrl: p.avatarUrl };
      })
    );
    this.loading.set(false);
  }

  async leave(): Promise<void> {
    const username = this.authService.getCurrentUsername();
    const t = this.team();
    if (!username || !t) return;
    await this.teamService.leave(t.id, username);
    this.router.navigate(['/search-teams'], { queryParams: { canJoin: 'true' } });
  }

  goSearch(): void {
    this.router.navigate(['/search-teams']);
  }
}
