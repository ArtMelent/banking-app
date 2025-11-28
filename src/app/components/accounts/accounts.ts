import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AccountService, Account } from '../../services/account';

@Component({
  selector: 'app-accounts',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './accounts.html',
  styleUrls: ['./accounts.scss']
})
export class AccountsComponent implements OnInit {
  /**
   * Why signal for accounts:
   * - Stores list of accounts
   * - Automatically updates template when changed
   * - Better performance than RxJS for this use case
   */
  accounts = signal<Account[]>([]);
  isLoading = signal(false);

  constructor(
    private accountService: AccountService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadAccounts();
  }

  /**
   * Load accounts from service
   */
  loadAccounts(): void {
    const accountsList = this.accountService.getAccounts();
    this.accounts.set(accountsList);
  }

  /**
   * Refresh accounts
   * 
   * Why:
   * - Set loading state
   * - Simulate network delay
   * - Reload data
   * - Clear loading state
   */
  onRefresh(): void {
    this.isLoading.set(true);

    setTimeout(() => {
      this.loadAccounts();
      this.isLoading.set(false);
    }, 500);
  }

  /**
   * Mask account number for security
   * 
   * Why:
   * - Hide sensitive data in UI
   * - Show only last 4 digits
   * - Security best practice
   */
  maskAccountNumber(accountNumber: string): string {
    return '*'.repeat(accountNumber.length - 4) + accountNumber.slice(-4);
  }

  /**
   * Format number as currency
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }

  /**
   * Navigate to transactions page for selected account
   */
  viewTransactions(accountId: string): void {
    this.router.navigate(['/accounts', accountId, 'transactions']);
  }
}