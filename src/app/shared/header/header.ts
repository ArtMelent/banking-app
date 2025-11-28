import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrls: ['./header.scss'],
})
export class Header {
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoggedIn = toSignal(this.authService.authState$, {
    initialValue: false,
  });

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
