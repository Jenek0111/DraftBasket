import { Component, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  isLoginPage = signal(false);
  isMyTeamPage = signal(false);
  isCreateTeamsPage = signal(false);
  isChatPage = signal(false);
  isDraftChatPage = signal(false);

  constructor(router: Router) {
    router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e) => {
      const url = (e as NavigationEnd).urlAfterRedirects;
      this.isLoginPage.set(url.startsWith('/login'));
      this.isCreateTeamsPage.set(url.startsWith('/create-team'));
      this.isMyTeamPage.set(url.startsWith('/my-team'));
      this.isChatPage.set(url.startsWith('/chat'));
      this.isDraftChatPage.set(url.startsWith('/draft-chat'));
    });
  }
}
