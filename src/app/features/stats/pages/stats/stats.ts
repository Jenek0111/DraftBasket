import { Component, inject, OnInit, signal } from '@angular/core';
import { PlayerService, PlayerData } from '../../../auth/services/player.service';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
  selector: 'app-stats',
  imports: [],
  templateUrl: './stats.html',
  styleUrl: './stats.scss',
})
export class StatsPage implements OnInit {
  player = signal<PlayerData | null>(null);
  currentUsername = signal('');
  loading = signal(true);

  private authService = inject(AuthService);
  constructor(private playerService: PlayerService) {}

  ngOnInit(): void {
    const username = this.authService.getCurrentUsername();
    this.currentUsername.set(username);

    if (!username) {
      this.loading.set(false);
      return;
    }

    // Сначала загружаем players.json, потом ищем игрока
    this.playerService.importFromJson().then(async () => {
      const found = (await this.playerService.getByUsername(username))
        ?? await this.playerService.ensurePlayer(username);
      this.player.set(found);
      this.loading.set(false);
    });
  }
}
