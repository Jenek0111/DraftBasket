import { Component, input } from '@angular/core';

export interface PlayerSlot {
  username: string;
  name: string;
  displayName: string;
  avatarUrl: string;
}

export interface MatchupTeam {
  label: string;
  rating: number;
  slots: (PlayerSlot | null)[];
}

@Component({
  selector: 'app-team-matchup',
  imports: [],
  templateUrl: './team-matchup.html',
  styleUrl: './team-matchup.scss',
})
export class TeamMatchupComponent {
  teamA = input.required<MatchupTeam>();
  teamB = input.required<MatchupTeam>();

  initial(slot: PlayerSlot): string {
    return (slot.displayName || slot.username).charAt(0).toUpperCase();
  }
}
