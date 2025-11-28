import { Routes } from '@angular/router';
import { authGuard } from './auth-guard';
import { LoginComponent } from './components/login/login';
import { AccountsComponent } from './components/accounts/accounts';
import { TransactionsComponent } from './components/transactions/transactions';
import { TransferComponent } from './components/transfer/transfer';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/accounts',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [authGuard]
  },
  {
    path: 'accounts',
    component: AccountsComponent,
    canActivate: [authGuard]
  },
  {
    path: 'accounts/:id/transactions',
    component: TransactionsComponent,
    canActivate: [authGuard]
  },
  {
    path: 'accounts/:id/transfer',
    component: TransferComponent,
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: '/accounts'
  }
];