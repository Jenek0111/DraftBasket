import { Component, ElementRef, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';
import { TeamService } from '../../services/team.service';

const UA_CITIES = [
  'Київ', 'Харків', 'Одеса', 'Дніпро', 'Запоріжжя', 'Львів',
  'Кривий Ріг', 'Миколаїв', 'Вінниця', 'Херсон', 'Полтава',
  'Чернігів', 'Черкаси', 'Суми', 'Житомир', 'Рівне',
  'Івано-Франківськ', 'Тернопіль', 'Луцьк', 'Хмельницький',
  'Чернівці', 'Ужгород', 'Кропивницький', 'Біла Церква',
  'Маріуполь', 'Мелітополь', 'Бердянськ', 'Нікополь',
];

@Component({
  selector: 'app-create-team',
  imports: [FormsModule],
  templateUrl: './create-team.html',
  styleUrl: './create-team.scss',
})
export class CreateTeamPage implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private teamService = inject(TeamService);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  name = '';
  description = '';
  location = '';
  avatarPreview = signal<string>('');
  submitting = signal(false);
  error = signal('');

  readonly cities = UA_CITIES;

  async ngOnInit(): Promise<void> {
    const username = this.authService.getCurrentUsername();
    if (!username) { this.router.navigate(['/login']); return; }
    const all = await this.teamService.getAll();
    const alreadyInTeam = all.some(t => t.memberIds.includes(username));
    if (alreadyInTeam) { this.router.navigate(['/my-team']); }
  }

  pickAvatar(): void {
    this.fileInput.nativeElement.click();
  }

  async onFileSelected(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const base64 = await this.toBase64(file);
    this.avatarPreview.set(base64);
  }

  private toBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async submit(): Promise<void> {
    if (!this.name.trim()) { this.error.set('Введіть назву команди'); return; }
    if (this.submitting()) return;

    const username = this.authService.getCurrentUsername();
    if (!username) return;

    this.submitting.set(true);
    this.error.set('');
    try {
      const tag = this.name.trim().substring(0, 3).toUpperCase();
      await this.teamService.create({
        name: this.name.trim(),
        tag,
        avatar: this.avatarPreview(),
        description: this.description.trim(),
        location: this.location,
        rating: 0,
        maxMembers: 5,
        memberIds: [username],
        score: 0,
        createdBy: username,
      });
      this.router.navigate(['/my-team']);
    } catch {
      this.error.set('Помилка при створенні команди');
    } finally {
      this.submitting.set(false);
    }
  }
}
