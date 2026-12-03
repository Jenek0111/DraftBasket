import { Component, ElementRef, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-settings',
  imports: [FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class SettingsPage implements OnInit {
  currentUser = signal<string>('');
  avatarUrl = signal<string>('');
  nickname = signal<string>('');
  trophies = signal<number>(0);
  nicknameInput = '';
  uploading = signal(false);
  savingNickname = signal(false);
  nicknameSaved = signal(false);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  private authService = inject(AuthService);
  private firestore = inject(Firestore);
  constructor(private router: Router) {}

  async ngOnInit(): Promise<void> {
    const username = this.authService.getCurrentUsername() || '(none)';
    this.currentUser.set(username);
    if (username !== '(none)') {
      const snap = await getDoc(doc(this.firestore, 'users', username));
      if (snap.exists()) {
        this.avatarUrl.set(snap.data()['avatarUrl'] ?? '');
        const saved = snap.data()['nickname'] ?? '';
        this.nickname.set(saved);
        this.nicknameInput = saved;
      }
      const playerSnap = await getDoc(doc(this.firestore, 'players', username.toLowerCase()));
      if (playerSnap.exists()) {
        this.trophies.set(playerSnap.data()['trophies'] ?? 0);
      }
    }
  }

  async saveNickname(): Promise<void> {
    const username = this.currentUser();
    if (!username || username === '(none)') return;
    this.savingNickname.set(true);
    try {
      await setDoc(doc(this.firestore, 'users', username), { nickname: this.nicknameInput.trim() }, { merge: true });
      this.nickname.set(this.nicknameInput.trim());
      this.nicknameSaved.set(true);
      setTimeout(() => this.nicknameSaved.set(false), 2000);
    } finally {
      this.savingNickname.set(false);
    }
  }

  pickAvatar(): void {
    this.fileInput.nativeElement.click();
  }

  async onFileSelected(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const username = this.currentUser();
    if (!username || username === '(none)') return;

    this.uploading.set(true);
    try {
      const base64 = await this.toBase64(file);
      await setDoc(doc(this.firestore, 'users', username), { avatarUrl: base64 }, { merge: true });
      this.avatarUrl.set(base64);
    } finally {
      this.uploading.set(false);
    }
  }

  private toBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  logout(): void {
    this.authService.logout().then(() => this.router.navigate(['/login']));
  }
}
