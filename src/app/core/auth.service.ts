import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of, tap, throwError } from 'rxjs';
import { User } from './models';

export interface AuthResponse {
  token: string;
  user: User;
}

const TOKEN_KEY = 'taskflow_token';
const USER_KEY = 'taskflow_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // localStorage n'existe pas côté serveur (rendu SSR d'Angular)
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  currentUser = signal<User | null>(this.readUser());

  // comptes fictifs (simulent la table des utilisateurs)
  private accounts = [
    { id: 1, fullName: 'Amine Berrada', email: 'amine@example.com', password: '1234' },
    { id: 2, fullName: 'Sara Lahlou', email: 'sara@example.com', password: '1234' },
    { id: 3, fullName: 'Youssef Kabbaj', email: 'youssef@example.com', password: '1234' }
  ];

  get token(): string | null {
    return this.isBrowser ? localStorage.getItem(TOKEN_KEY) : null;
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  // plus tard : POST /api/auth/login  { email, password }  ->  { token, user }
  login(email: string, password: string): Observable<AuthResponse> {
    const acc = this.accounts.find(
      a => a.email === email.toLowerCase() && a.password === password
    );
    if (!acc) {
      return throwError(() => new Error('Email ou mot de passe incorrect.'));
    }
    return this.respond(acc.id, acc.fullName, acc.email);
  }

  // plus tard : POST /api/auth/register  { fullName, email, password }  ->  { token, user }
  register(fullName: string, email: string, password: string): Observable<AuthResponse> {
    if (!fullName || !email || password.length < 4) {
      return throwError(() => new Error('Remplissez tous les champs (mot de passe : 4 caractères minimum).'));
    }
    if (this.accounts.some(a => a.email === email.toLowerCase())) {
      return throwError(() => new Error('Un compte existe déjà avec cet email.'));
    }
    const id = this.accounts.length + 1;
    this.accounts.push({ id, fullName, email: email.toLowerCase(), password });
    return this.respond(id, fullName, email.toLowerCase());
  }

  logout() {
    if (this.isBrowser) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    this.currentUser.set(null);
  }

  private respond(id: number, fullName: string, email: string): Observable<AuthResponse> {
    const response: AuthResponse = { token: 'fake-jwt-' + id, user: { id, fullName, email } };
    return of(response).pipe(tap(r => this.save(r)));
  }

  private save(r: AuthResponse) {
    if (this.isBrowser) {
      localStorage.setItem(TOKEN_KEY, r.token);
      localStorage.setItem(USER_KEY, JSON.stringify(r.user));
    }
    this.currentUser.set(r.user);
  }

  private readUser(): User | null {
    if (!this.isBrowser) return null;
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}