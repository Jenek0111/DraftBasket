import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TeamData {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  members: number;
  maxMembers: number;
  score: number;
  memberAvatars?: string[];
}

@Component({
  selector: 'app-team-card',
  imports: [CommonModule],
  templateUrl: './team-card.html',
  styleUrl: './team-card.scss',
})
export class TeamCard {
  team = input.required<TeamData>();
  joined = output<void>();
  joinLabel = input<string>('JOIN');
  hideJoin = input<boolean>(false);

  // r=17 => circumference = 2π×17 ≈ 106.8
  readonly circumference = 2 * Math.PI * 17;

  get dashOffset(): number {
    const pct = Math.min(Math.max(this.team().rating, 0), 100) / 100;
    return this.circumference * (1 - pct);
  }
}
