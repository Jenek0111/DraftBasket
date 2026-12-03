import { Routes } from '@angular/router';
import { Home } from './features/home/pages/home/home';
import { LoginPage } from './features/auth/pages/login/login';
import { StatsPage } from './features/stats/pages/stats/stats';
import { JoinCourtPage } from './features/teams/pages/join-court/join-court';
import { SearchTeamsPage } from './features/teams/pages/search-teams/search-teams';
import { FindOpponentsPage } from './features/teams/pages/find-opponents/find-opponents';
import { SettingsPage } from './features/settings/pages/settings/settings';
import { DraftPage } from './features/draft/pages/draft/draft';
import { MyTeamPage } from './features/teams/pages/my-team/my-team';
import { CreateTeamPage } from './features/teams/pages/create-team/create-team';
import { ChatPage } from './features/chat/pages/chat/chat';
import { DraftChatPage } from './features/chat/pages/draft-chat/draft-chat';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginPage },
  { path: 'home', component: Home },
  { path: 'stats', component: StatsPage },
  { path: 'join-court', component: JoinCourtPage },
  { path: 'search-teams', component: SearchTeamsPage },
  { path: 'find-opponents', component: FindOpponentsPage },
  { path: 'settings', component: SettingsPage },
  { path: 'draft', component: DraftPage },
  { path: 'my-team', component: MyTeamPage },
  { path: 'create-team', component: CreateTeamPage },
  { path: 'chat', component: ChatPage },
  { path: 'draft-chat', component: DraftChatPage },
];
