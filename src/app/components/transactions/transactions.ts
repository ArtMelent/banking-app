import { Component, OnInit, signal, computed } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AccountService, Account, Transaction } from '../../services/account';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transactions.html',
  styleUrls: ['./transactions.scss']
})
export class TransactionsComponent implements OnInit {
  account = signal<Account | undefined>(undefined);
  transactions = signal<Transaction[]>([]);

  searchTerm = signal('');
  selectedType = signal<'all' | 'debit' | 'credit'>('all');
  sortOrder = signal<'newest' | 'oldest'>('newest');
  currentPage = signal(1);

  filteredTransactions = computed(() => {
    let filtered = [...this.transactions()];

    const search = this.searchTerm().toLowerCase();
    if (search) {
      filtered = filtered.filter(t =>
        t.description.toLowerCase().includes(search)
      );
    }

    if (this.selectedType() === 'debit') {
      filtered = filtered.filter(t => t.amount < 0);
    } else if (this.selectedType() === 'credit') {
      filtered = filtered.filter(t => t.amount > 0);
    }

    filtered.sort((a, b) => {
      if (this.sortOrder() === 'newest') {
        return b.date.getTime() - a.date.getTime();
      } else {
        return a.date.getTime() - b.date.getTime();
      }
    });

    return filtered;
  });

  itemsPerPage = 5;

  paginatedTransactions = computed(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredTransactions().slice(start, end);
  });

  totalPages = computed(() => {
    return Math.ceil(this.filteredTransactions().length / this.itemsPerPage);
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private accountService: AccountService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const accountId = params.get('id');
      if (accountId) {
        this.loadAccountAndTransactions(accountId);
      }
    });
  }

  private loadAccountAndTransactions(accountId: string): void {
    const acc = this.accountService.getAccountById(accountId);
    this.account.set(acc);

    const txns = this.accountService.getTransactionsByAccountId(accountId);
    this.transactions.set(txns);
  }

  onSortToggle(): void {
    this.sortOrder.set(this.sortOrder() === 'newest' ? 'oldest' : 'newest');
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(page => page + 1);
      window.scrollTo(0, 0);
    }
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update(page => page - 1);
      window.scrollTo(0, 0);
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  }

  getAmountColor(amount: number): string {
    return amount < 0 ? '#e74c3c' : '#27ae60';
  }

  goTransfer(): void {
    this.router.navigate(['/accounts', this.account()?.id, 'transfer']);
  }

  goBack(): void {
    this.router.navigate(['/accounts']);
  }
}