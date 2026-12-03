import { Component, input } from '@angular/core';

export interface KeyPlayer {
  name: string;
  ppg: number;
  rebounds: number;
  blocks: number;
  advantage: 'up' | 'down';
}

export interface KeyPlayerPair {
  playerA: KeyPlayer;
  playerB: KeyPlayer;
}

@Component({
  selector: 'app-key-players',
  imports: [],
  templateUrl: './key-players.html',
  styleUrl: './key-players.scss',
})
export class KeyPlayersComponent {
  pairs = input.required<KeyPlayerPair[]>();
}
