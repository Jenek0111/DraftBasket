import {
  AfterViewChecked,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';
import { TeamService, Team } from '../../../teams/services/team.service';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  where,
  Firestore,
} from '@angular/fire/firestore';

export interface ChatMessage {
  id: string;
  text: string;
  username: string;
  nickname: string;
  timestamp: number;
  expiresAt: number;
}

const EIGHT_DAYS_MS = 8 * 24 * 60 * 60 * 1000;

@Component({
  selector: 'app-chat',
  imports: [FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
})
export class ChatPage implements OnInit, OnDestroy, AfterViewChecked {
  private authService = inject(AuthService);
  private teamService = inject(TeamService);
  private firestore = inject(Firestore);
  private router = inject(Router);

  @ViewChild('msgList') msgList!: ElementRef<HTMLDivElement>;

  team = signal<Team | null>(null);
  messages = signal<ChatMessage[]>([]);
  loading = signal(true);
  sending = signal(false);
  messageText = '';

  currentUsername = '';
  currentNickname = '';

  private unsub: (() => void) | null = null;
  private needsScroll = false;

  async ngOnInit(): Promise<void> {
    this.currentUsername = this.authService.getCurrentUsername();
    if (!this.currentUsername) {
      this.router.navigate(['/login']);
      return;
    }

    const userSnap = await getDoc(doc(this.firestore, 'users', this.currentUsername));
    this.currentNickname = userSnap.exists()
      ? (userSnap.data()['nickname'] || this.currentUsername)
      : this.currentUsername;

    const all = await this.teamService.getAll();
    const myTeam = all.find(t => t.memberIds.includes(this.currentUsername)) ?? null;
    this.team.set(myTeam);

    if (!myTeam) {
      this.loading.set(false);
      return;
    }

    await this.cleanExpired(myTeam.id);

    const col = collection(this.firestore, `chats/${myTeam.id}/messages`);
    const q = query(col, orderBy('timestamp', 'asc'));

    this.unsub = onSnapshot(q, snap => {
      this.messages.set(
        snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<ChatMessage, 'id'>) }))
      );
      this.loading.set(false);
      this.needsScroll = true;
    });
  }

  ngAfterViewChecked(): void {
    if (this.needsScroll) {
      this.scrollBottom();
      this.needsScroll = false;
    }
  }

  ngOnDestroy(): void {
    this.unsub?.();
  }

  async send(): Promise<void> {
    const text = this.messageText.trim();
    if (!text || this.sending()) return;
    const t = this.team();
    if (!t) return;

    this.sending.set(true);
    this.messageText = '';
    try {
      const now = Date.now();
      await addDoc(collection(this.firestore, `chats/${t.id}/messages`), {
        text,
        username: this.currentUsername,
        nickname: this.currentNickname,
        timestamp: now,
        expiresAt: now + EIGHT_DAYS_MS,
      });
    } finally {
      this.sending.set(false);
    }
  }

  isOwn(msg: ChatMessage): boolean {
    return msg.username === this.currentUsername;
  }

  formatTime(ts: number): string {
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  }

  goBack(): void {
    history.back();
  }

  private async cleanExpired(teamId: string): Promise<void> {
    const col = collection(this.firestore, `chats/${teamId}/messages`);
    const q = query(col, where('expiresAt', '<', Date.now()));
    const snap = await getDocs(q);
    await Promise.all(snap.docs.map(d => deleteDoc(d.ref)));
  }

  private scrollBottom(): void {
    try {
      const el = this.msgList?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    } catch { /* ignore */ }
  }
}
