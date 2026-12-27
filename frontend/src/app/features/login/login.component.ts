import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

type Mode = 'login' | 'register';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  readonly mode = signal<Mode>('login');
  readonly needsSetup = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly loading = signal(false);

  readonly loginForm: ReturnType<FormBuilder['group']>;
  readonly registerForm: ReturnType<FormBuilder['group']>;

  constructor(
    private readonly fb: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.authService.getSetupStatus().subscribe({
      next: (status) => {
        this.needsSetup.set(status.needsSetup);
        if (status.needsSetup) {
          this.mode.set('register');
        }
      },
      error: () => this.needsSetup.set(false)
    });
  }

  showRegister(): void {
    this.errorMessage.set(null);
    this.mode.set('register');
  }

  showLogin(): void {
    this.errorMessage.set(null);
    this.mode.set('login');
  }

  submitLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.loading.set(true);

    const { username, password } = this.loginForm.getRawValue();

    this.authService.login({ username: username!, password: password! }).subscribe({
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

  submitRegister(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.loading.set(true);

    const { username, firstName, lastName, email, password } = this.registerForm.getRawValue();

    this.authService
      .register({ username: username!, firstName: firstName!, lastName: lastName!, email: email!, password: password! })
      .subscribe({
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
