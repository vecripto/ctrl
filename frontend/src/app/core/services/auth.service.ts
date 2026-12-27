import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, MeResponse, RegisterRequest, SetupStatusResponse } from '../models/auth.model';

export const TOKEN_KEY = 'ctrl_auth_token';
const USERNAME_KEY = 'ctrl_auth_username';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  readonly username = signal<string | null>(localStorage.getItem(USERNAME_KEY));
  readonly resourceKeys = signal<Set<string>>(new Set());

  constructor(private readonly http: HttpClient) {
    if (this.isAuthenticated()) {
      this.loadPermissions();
    }
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, request)
      .pipe(tap((response) => this.setSession(response)));
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/register`, request)
      .pipe(tap((response) => this.setSession(response)));
  }

  getSetupStatus(): Observable<SetupStatusResponse> {
    return this.http.get<SetupStatusResponse>(`${this.apiUrl}/setup-status`);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    this.username.set(null);
    this.resourceKeys.set(new Set());
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  hasAccess(resourceKey: string): boolean {
    return this.resourceKeys().has(resourceKey);
  }

  private setSession(response: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(USERNAME_KEY, response.username);
    this.username.set(response.username);
    this.loadPermissions();
  }

  private loadPermissions(): void {
    this.http.get<MeResponse>(`${this.apiUrl}/me`).subscribe({
      next: (response) => this.resourceKeys.set(new Set(response.resourceKeys)),
      error: () => this.resourceKeys.set(new Set())
    });
  }
}
