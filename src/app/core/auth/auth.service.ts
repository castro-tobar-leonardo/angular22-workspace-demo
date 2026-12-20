import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { APP_CONFIG } from '../config/app-config.token';
import { LoginResponse, AuthUser } from './auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly accessTokenStorageKey = 'auth.accessToken';
  private readonly http = inject(HttpClient);
  private readonly config = inject(APP_CONFIG);

  private readonly _accessToken = signal<string | null>(null);
  private readonly _user = signal<AuthUser | null>(null);

  readonly accessToken = this._accessToken.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this._accessToken()));

  constructor() {
    this.restoreSession();
  }

  login(email: string, password: string) {
    return this.http
      .post<LoginResponse>(`${this.config.apiBaseUrl}/auth/login`, { email, password })
      .pipe(
        tap((res) => {
          this._accessToken.set(res.accessToken);
          this._user.set(res.user);
          sessionStorage.setItem(this.accessTokenStorageKey, res.accessToken);
        }),
      );
  }

  restoreSession(): void {
    const accessToken = sessionStorage.getItem(this.accessTokenStorageKey);
    this._accessToken.set(accessToken);
  }

  clearSession(): void {
    this._accessToken.set(null);
    this._user.set(null);
    sessionStorage.removeItem(this.accessTokenStorageKey);
  }
}