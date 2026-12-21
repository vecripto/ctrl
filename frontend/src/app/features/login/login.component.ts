import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  readonly mode = signal<'login' | 'register'>('login');
  readonly errorMessage = signal<string | null>(null);
  readonly loading = signal(false);

  readonly form: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router
  ) {
    this.form = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      email: ['']
    });
  }

  toggleMode(): void {
    this.mode.set(this.mode() === 'login' ? 'register' : 'login');
    this.errorMessage.set(null);
    this.form.get('email')?.setValidators(this.mode() === 'register' ? [Validators.required, Validators.email] : []);
    this.form.get('email')?.updateValueAndValidity();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.loading.set(true);

    const { username, password, email } = this.form.getRawValue();
    const request$ =
      this.mode() === 'login'
        ? this.authService.login({ username: username!, password: password! })
        : this.authService.register({ username: username!, password: password!, email: email! });

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/app/users');
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(typeof err.error === 'string' ? err.error : 'Ocurrió un error, inténtalo de nuevo.');
      }
    });
  }
}
