import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-button',
  imports: [CommonModule],
  templateUrl: './button.html',
  styleUrl: './button.scss',
})
export class AppButton {
  label = input.required<string>();
  disabled = input(false);
  type = input<'button' | 'submit'>('button');
  routerLink = input<string | null>(null);
  clicked = output<void>();

  constructor(private router: Router) {}

  onClick(): void {
    if (!this.disabled()) {
      this.clicked.emit();
      const link = this.routerLink();
      if (link) {
        this.router.navigateByUrl(link);
      }
    }
  }
}
