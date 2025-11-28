import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth';
import { Header } from "./shared/header/header";
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, Header],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoggedIn = toSignal(this.authService.authState$, {
    initialValue: this.authService.isAuthenticated()
  });

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
