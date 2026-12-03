import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';
import { TeamService } from '../../services/team.service';

@Component({
  selector: 'app-join-court',
  imports: [],
  templateUrl: './join-court.html',
  styleUrl: './join-court.scss',
})
export class JoinCourtPage implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private teamService = inject(TeamService);

  hasTeam = signal(false);

  async ngOnInit(): Promise<void> {
    const username = this.authService.getCurrentUsername();
    if (username) {
      const all = await this.teamService.getAll();
      this.hasTeam.set(all.some(t => t.memberIds.includes(username)));
    }
  }

  goToCreateTeam(): void {
    this.router.navigate(['/create-team']);
  }

  async goToSearchTeams(): Promise<void> {
    const username = this.authService.getCurrentUsername();
    if (username) {
      const all = await this.teamService.getAll();
      const hasTeam = all.some(t => t.memberIds.includes(username));
      if (hasTeam) {
        this.router.navigate(['/find-opponents']);
        return;
      }
    }
    this.router.navigate(['/search-teams'], { queryParams: { canJoin: 'true' } });
  }
}
