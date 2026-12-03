import { Component, input, output } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AppButton } from '../../../../shared/components/button/button';

@Component({
  selector: 'app-login-form',
  imports: [ReactiveFormsModule, AppButton],
  templateUrl: './login-form.html',
  styleUrl: './login-form.scss',
})
export class LoginForm {
  errorMessage = input('');
  submitted = output<{ username: string; password: string }>();
  startDraft = output<void>();

  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  onStartDraft(): void {
    this.startDraft.emit();
  }

  onNext(): void {
    console.log(this.form.value);
    if (this.form.valid) {
      this.submitted.emit(this.form.value);
    }
  }
}
