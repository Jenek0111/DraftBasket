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
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';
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
  Firestore,
} from '@angular/fire/firestore';

interface DraftChatMessage {
  id: string;
  text: string;
  username: string;
  nickname: string;
  teamId: string;
  timestamp: number;
}

interface DraftChatMeta {
  team1Id: string;
  team2Id: string;
  team1Name: string;
  team2Name: string;
  createdAt: number;
  expiresAt: number;
}

@Component({
  selector: 'app-draft-chat',
  imports: [FormsModule],
  templateUrl: './draft-chat.html',
  styleUrl: './draft-chat.scss',
})
export class DraftChatPage implements OnInit, OnDestroy, AfterViewChecked {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);
  private firestore = inject(Firestore);

  @ViewChild('msgList') msgList!: ElementRef<HTMLDivElement>;

  meta = signal<DraftChatMeta | null>(null);
  messages = signal<DraftChatMessage[]>([]);
  loading = signal(true);
  sending = signal(false);
  expired = signal(false);
  notAllowed = signal(false);
  messageText = '';

  currentUsername = '';
  currentNickname = '';
  currentTeamId = '';
  chatId = '';

  private unsub: (() => void) | null = null;
  private needsScroll = false;

  async ngOnInit(): Promise<void> {
    this.currentUsername = this.authService.getCurrentUsername();
    if (!this.currentUsername) {
      this.router.navigate(['/login']);
      return;
    }

    this.chatId = this.route.snapshot.queryParamMap.get('id') ?? '';
    if (!this.chatId) {
      this.router.navigate(['/draft']);
      return;
    }

    // Load nickname
    const userSnap = await getDoc(doc(this.firestore, 'users', this.currentUsername));
    const userData = userSnap.exists() ? userSnap.data() : {};
    this.currentNickname = userData['nickname'] || this.currentUsername;

    // Load chat meta
    const chatRef = doc(this.firestore, 'draftChats', this.chatId);
    const chatSnap = await getDoc(chatRef);

    if (!chatSnap.exists()) {
      this.expired.set(true);
      this.loading.set(false);
      return;
    }

    const data = chatSnap.data() as DraftChatMeta;

    // Check expiry → destroy entire chat
    if (data.expiresAt < Date.now()) {
      await this.destroyChat(this.chatId);
      this.expired.set(true);
      this.loading.set(false);
      return;
    }

    this.meta.set(data);

    // Check membership: user must be in team1 or team2
    const myTeamId = userData['teamId'] ?? '';
    if (myTeamId !== data.team1Id && myTeamId !== data.team2Id) {
      // Try checking via teams collection
      const t1Snap = await getDoc(doc(this.firestore, 'teams', data.team1Id));
      const t2Snap = await getDoc(doc(this.firestore, 'teams', data.team2Id));
      const t1Members: string[] = t1Snap.exists() ? (t1Snap.data()['memberIds'] ?? []) : [];
      const t2Members: string[] = t2Snap.exists() ? (t2Snap.data()['memberIds'] ?? []) : [];

      if (t1Members.includes(this.currentUsername)) {
        this.currentTeamId = data.team1Id;
      } else if (t2Members.includes(this.currentUsername)) {
        this.currentTeamId = data.team2Id;
      } else {
        this.notAllowed.set(true);
        this.loading.set(false);
        return;
      }
    } else {
      this.currentTeamId = myTeamId;
    }

    // Subscribe to messages
    const col = collection(this.firestore, `draftChats/${this.chatId}/messages`);
    const q = query(col, orderBy('timestamp', 'asc'));
    this.unsub = onSnapshot(q, snap => {
      this.messages.set(
        snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<DraftChatMessage, 'id'>) }))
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
    this.sending.set(true);
    this.messageText = '';
    try {
      await addDoc(collection(this.firestore, `draftChats/${this.chatId}/messages`), {
        text,
        username: this.currentUsername,
        nickname: this.currentNickname,
        teamId: this.currentTeamId,
        timestamp: Date.now(),
      });
    } finally {
      this.sending.set(false);
    }
  }

  isOwn(msg: DraftChatMessage): boolean {
    return msg.username === this.currentUsername;
  }

  isMyTeam(msg: DraftChatMessage): boolean {
    return msg.teamId === this.currentTeamId;
  }

  formatTime(ts: number): string {
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  }

  daysLeft(): number {
    const m = this.meta();
    if (!m) return 0;
    return Math.max(0, Math.ceil((m.expiresAt - Date.now()) / (24 * 60 * 60 * 1000)));
  }

  goBack(): void {
    history.back();
  }

  private async destroyChat(chatId: string): Promise<void> {
    const msgCol = collection(this.firestore, `draftChats/${chatId}/messages`);
    const snap = await getDocs(msgCol);
    await Promise.all(snap.docs.map(d => deleteDoc(d.ref)));
    await deleteDoc(doc(this.firestore, 'draftChats', chatId));
  }

  private scrollBottom(): void {
    try {
      const el = this.msgList?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    } catch { /* ignore */ }
  }
}
