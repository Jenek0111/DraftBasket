import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LoginForm } from '../../components/login-form/login-form';
import { AuthService } from '../../services/auth.service';
import { PlayerService } from '../../services/player.service';

@Component({
  selector: 'app-login-page',
  imports: [LoginForm],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class LoginPage {
  errorMessage = signal('');

  constructor(
    private router: Router,
    private auth: AuthService,
    private playerService: PlayerService,
  ) {}

  onStartDraft(): void {
    this.router.navigate(['/home']);
  }

  async onSubmit(credentials: { username: string; password: string }): Promise<void> {
    if (!credentials.username.trim() || !credentials.password.trim()) {
      this.errorMessage.set('Заполните все поля.');
      return;
    }

    const result = await this.auth.loginOrRegister(credentials.username, credentials.password);

    if (result === 'wrong_password') {
      this.errorMessage.set('Неверный пароль.');
      return;
    }
    if (result === 'weak_password') {
      this.errorMessage.set('Пароль должен содержать минимум 6 символов.');
      return;
    }

    this.errorMessage.set('');

    // Используем нормализованный username из AuthService (без @domain)
    const normalizedUsername = this.auth.getCurrentUsername();

    // Импортируем известных игроков из JSON, затем гарантируем профиль для текущего юзера
    this.playerService.importFromJson().then(() => {
      this.playerService.ensurePlayer(normalizedUsername);
      // fire-and-forget: ensures profile exists in Firestore
    });

    this.router.navigate(['/home']);
  }
}
