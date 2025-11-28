import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { isBrowser } from '../is-browser';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private tokenKey = 'auth-token';
  private readonly VALID_EMAIL = 'test@bank.com';
  private readonly VALID_PASSWORD = '123456';

  // BehaviorSubject to track login state
  private authSubject = new BehaviorSubject<boolean>(this.hasToken());
  public authState$ = this.authSubject.asObservable();

  private hasToken(): boolean {
    if (!isBrowser()) return false;
    return !!localStorage.getItem(this.tokenKey);
  }

  login(email: string, password: string): boolean {
    if (email === this.VALID_EMAIL && password === this.VALID_PASSWORD) {
      if (isBrowser()) {
        localStorage.setItem(this.tokenKey, 'mock-token-' + Date.now());
      }
      this.authSubject.next(true); // emit new state
      return true;
    }
    return false;
  }

  logout(): void {
    if (isBrowser()) {
      localStorage.removeItem(this.tokenKey);
    }
    this.authSubject.next(false); // emit new state
  }

  isAuthenticated(): boolean {
    return this.authSubject.value; // current state
  }

  getToken(): string | null {
    if (!isBrowser()) return null;
    return localStorage.getItem(this.tokenKey);
  }
}
