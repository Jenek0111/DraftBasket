import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TeamCard, TeamData } from '../../components/team-card/team-card';
import { TeamService } from '../../services/team.service';
import { AuthService } from '../../../auth/services/auth.service';
import { Firestore, doc, setDoc, getDocs, collection } from '@angular/fire/firestore';

@Component({
  selector: 'app-find-opponents',
  imports: [FormsModule, TeamCard],
  templateUrl: './find-opponents.html',
  styleUrl: './find-opponents.scss',
})
export class FindOpponentsPage implements OnInit {
  private teamService = inject(TeamService);
  private router = inject(Router);

  searchQuery = signal('');
  showAdvanced = signal(false);
  errorMessage = signal<string | null>(null);
  private _teams = signal<TeamData[]>([]);

  private authService = inject(AuthService);

  private get currentUsername(): string {
    return this.authService.getCurrentUsername();
  }

  ngOnInit(): void {
    this.teamService.importFromJson().then(() =>
      this.teamService.calculateRatings().then(() => this.refreshTeams())
    );
    this.refreshTeams();
  }

  private async refreshTeams(): Promise<void> {
    const username = this.currentUsername;
    const all = await this.teamService.getAll();
    const avatarSnap = await getDocs(collection(this.firestore, 'users'));
    const avatarMap = new Map<string, string>();
    avatarSnap.forEach(d => avatarMap.set(d.id, d.data()['avatarUrl'] ?? ''));
    // Only show teams the current user is NOT a member of
    this._teams.set(
      all
        .filter(t => !t.memberIds.includes(username))
        .map(t => ({
          id: t.id,
          name: t.name,
          avatar: t.avatar,
          rating: t.rating,
          members: t.memberIds.length,
          maxMembers: t.maxMembers,
          score: t.score,
          memberAvatars: t.memberIds.map(id => avatarMap.get(id.toLowerCase()) ?? ''),
        }))
    );
  }

  get filteredTeams(): TeamData[] {
    const q = this.searchQuery().toLowerCase().trim();
    const all = this._teams();
    if (!q) return all;
    return all.filter(t => t.name.toLowerCase().includes(q));
  }

  private firestore = inject(Firestore);

  onSearch(): void {}

  async onConquest(teamId: string): Promise<void> {
    this.errorMessage.set(null);
    const username = this.authService.getCurrentUsername();

    // Check current user's team size
    const all = await this.teamService.getAll();
    const myTeam = all.find(t => t.memberIds.includes(username));
    if (!myTeam || myTeam.memberIds.length < 5) {
      this.errorMessage.set('Your team must have at least 5 players to challenge an opponent.');
      return;
    }

    // Check opponent team size
    const opponentTeam = all.find(t => t.id === teamId);
    if (!opponentTeam || opponentTeam.memberIds.length < 5) {
      this.errorMessage.set('The opponent team must have at least 5 players.');
      return;
    }

    if (username) {
      await setDoc(doc(this.firestore, 'users', username), { opponentTeamId: teamId }, { merge: true });
    }
    this.router.navigate(['/draft']);
  }

  toggleAdvanced(): void {
    this.showAdvanced.set(!this.showAdvanced());
  }
}
