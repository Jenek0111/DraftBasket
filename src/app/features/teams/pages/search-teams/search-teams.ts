import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TeamCard, TeamData } from '../../components/team-card/team-card';
import { TeamService } from '../../services/team.service';
import { AuthService } from '../../../auth/services/auth.service';
import { Firestore, getDocs, collection } from '@angular/fire/firestore';

@Component({
  selector: 'app-search-teams',
  imports: [FormsModule, TeamCard],
  templateUrl: './search-teams.html',
  styleUrl: './search-teams.scss',
})
export class SearchTeamsPage implements OnInit {
  private teamService = inject(TeamService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private firestore = inject(Firestore);

  canJoin = signal(false);
  searchQuery = signal('');
  showAdvanced = signal(false);
  private _teams = signal<TeamData[]>([]);

  ngOnInit(): void {
    this.canJoin.set(this.route.snapshot.queryParamMap.get('canJoin') === 'true');
    this.teamService.importFromJson().then(async () => {
      await this.teamService.calculateRatings();
      const username = this.authService.getCurrentUsername();
      const all = await this.teamService.getAll();
      const avatarMap = await this.loadAvatarMap();
      // Hide user's own team from list
      this._teams.set(
        all
          .filter(t => !username || !t.memberIds.includes(username))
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
    });
  }

  private async loadAvatarMap(): Promise<Map<string, string>> {
    const snap = await getDocs(collection(this.firestore, 'users'));
    const map = new Map<string, string>();
    snap.forEach(d => map.set(d.id, d.data()['avatarUrl'] ?? ''));
    return map;
  }

  private async refreshTeams(): Promise<void> {
    const username = this.authService.getCurrentUsername();
    const teams = await this.teamService.getAll();
    const avatarMap = await this.loadAvatarMap();
    this._teams.set(
      teams
        .filter(t => !username || !t.memberIds.includes(username))
        .map(t => ({
      id: t.id,
      name: t.name,
      avatar: t.avatar,
      rating: t.rating,
      members: t.memberIds.length,
      maxMembers: t.maxMembers,
      score: t.score,
    })));
  }

  get filteredTeams(): TeamData[] {
    const q = this.searchQuery().toLowerCase().trim();
    const all = this._teams();
    if (!q) return all;
    return all.filter(t => t.name.toLowerCase().includes(q));
  }

  onSearch(): void {
    // filteredTeams getter handles reactivity
  }

  private authService = inject(AuthService);

  async onJoin(teamId: string): Promise<void> {
    const username = this.authService.getCurrentUsername();
    if (!username) return;
    await this.teamService.join(teamId, username);
    this.router.navigate(['/find-opponents']);
  }

  toggleAdvanced(): void {
    this.showAdvanced.set(!this.showAdvanced());
  }
}
