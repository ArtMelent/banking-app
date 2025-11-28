import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './services/auth';
import { isBrowser } from './is-browser';

export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!isBrowser()) return true;

  const loggedIn = authService.isAuthenticated();

  // If user is going to login page
  if (route.routeConfig?.path === 'login') {
    if (loggedIn) {
      router.navigate(['/accounts']);
      return false; 
    }
    return true; 
  }

  if (loggedIn) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};
