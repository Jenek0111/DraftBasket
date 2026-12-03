import { Component, input } from '@angular/core';

export interface CompatibilityBar {
  label: string;
  valueA: number; // 0–100
  valueB: number; // 0–100
  isSynergy?: boolean;
}

export interface CompatibilityData {
  scoreA: number;
  scoreB: number;
  bars: CompatibilityBar[];
  winRate: number;
}

@Component({
  selector: 'app-team-compatibility',
  imports: [],
  templateUrl: './team-compatibility.html',
  styleUrl: './team-compatibility.scss',
})
export class TeamCompatibilityComponent {
  data = input.required<CompatibilityData>();
}
