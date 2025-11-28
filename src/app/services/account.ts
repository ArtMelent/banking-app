import { Injectable, signal, computed } from '@angular/core';
import { isBrowser } from '../is-browser';

/**
 * Account interface
 * 
 * Why:
 * - TypeScript interfaces provide type safety
 * - Self-documenting code structure
 * - Prevents runtime errors
 */
export interface Account {
  id: string;
  name: string;
  accountNumber: string;
  balance: number;
}

/**
 * Transaction interface
 */
export interface Transaction {
  id: string;
  accountId: string;
  description: string;
  category: string;
  amount: number;
  date: Date;
}

@Injectable({
  providedIn: 'root'
})
export class AccountService {
  /**
   * Signals for reactive state management
   * 
   * Why signals over RxJS here:
   * - Simpler syntax for basic state
   * - Better performance for Angular 20
   * - Automatic template updates
   * - Easier to understand for beginners
   */
  private accountsSignal = signal<Account[]>([]);
  private transactionsSignal = signal<Transaction[]>([]);

  // Expose as read-only signals
  accounts = this.accountsSignal.asReadonly();
  transactions = this.transactionsSignal.asReadonly();

  private readonly ACCOUNTS_KEY = 'banking-accounts';
  private readonly TRANSACTIONS_KEY = 'banking-transactions';

  constructor() {
    this.initializeData();
  }

  /**
   * Initialize data from localStorage or mock data
   * 
   * Why:
   * - Check localStorage first (persisted data)
   * - Fall back to mock data if first time
   * - Converts JSON strings back to Date objects
   */
  private initializeData(): void {
  if (!isBrowser()) return; 

  const storedAccounts = localStorage.getItem(this.ACCOUNTS_KEY);
  const storedTransactions = localStorage.getItem(this.TRANSACTIONS_KEY);

    if (storedAccounts) {
      const accounts = JSON.parse(storedAccounts);
      this.accountsSignal.set(accounts);
    } else {
      const mockAccounts: Account[] = [
        { id: '1', name: 'Checking', accountNumber: '1234567890', balance: 5000 },
        { id: '2', name: 'Savings', accountNumber: '0987654321', balance: 15000 }
      ];
      this.accountsSignal.set(mockAccounts);
      this.saveAccounts(mockAccounts);
    }

    if (storedTransactions) {
      const rawTransactions: (Omit<Transaction, 'date'> & { date: string })[] =
        JSON.parse(storedTransactions);

      const transactions: Transaction[] = rawTransactions.map(t => ({
        ...t,
        date: new Date(t.date)
      }));

      this.transactionsSignal.set(transactions);
    } else {
      const mockTransactions: Transaction[] = [
        {
          id: '1',
          accountId: '1',
          description: 'Grocery Store',
          category: 'Food',
          amount: -50,
          date: new Date(Date.now() - 86400000)
        },
        {
          id: '2',
          accountId: '1',
          description: 'Salary Deposit',
          category: 'Income',
          amount: 2500,
          date: new Date(Date.now() - 172800000)
        },
        {
          id: '3',
          accountId: '2',
          description: 'Interest',
          category: 'Income',
          amount: 25,
          date: new Date(Date.now() - 259200000)
        }
      ];
      this.transactionsSignal.set(mockTransactions);
      this.saveTransactions(mockTransactions);
    }
  }

  /**
   * Get all accounts
   */
  getAccounts(): Account[] {
    return this.accountsSignal();
  }

  /**
   * Get a specific account by ID
   */
  getAccountById(id: string): Account | undefined {
    return this.accountsSignal().find(acc => acc.id === id);
  }

  /**
   * Get all transactions for a specific account
   */
  getTransactionsByAccountId(accountId: string): Transaction[] {
    return this.transactionsSignal().filter(t => t.accountId === accountId);
  }

  /**
   * Save updated accounts to localStorage and signal
   * 
   * Why:
   * - Persists data across page reloads
   * - Updates signal, triggering template updates
   */
  private saveAccounts(accounts: Account[]): void {
    localStorage.setItem(this.ACCOUNTS_KEY, JSON.stringify(accounts));
    this.accountsSignal.set(accounts);
  }

  /**
   * Save updated transactions to localStorage and signal
   */
  private saveTransactions(transactions: Transaction[]): void {
    localStorage.setItem(this.TRANSACTIONS_KEY, JSON.stringify(transactions));
    this.transactionsSignal.set(transactions);
  }

  /**
   * Transfer money between accounts
   * 
   * Why:
   * - Atomically updates both accounts and creates transactions
   * - Ensures data consistency (no orphaned updates)
   * - Persists all changes together
   */
  transferMoney(fromAccountId: string, toAccountId: string, amount: number, note: string): void {
    const accounts = [...this.accountsSignal()];
    const transactions = [...this.transactionsSignal()];

    const fromAccount = accounts.find(a => a.id === fromAccountId);
    const toAccount = accounts.find(a => a.id === toAccountId);

    if (fromAccount && toAccount) {
      // Update balances
      fromAccount.balance -= amount;
      toAccount.balance += amount;
      

      // Create transfer transactions
      const newTransactions: Transaction[] = [
        {
          id: Date.now().toString(),
          accountId: fromAccountId,
          description: `Transfer to ${toAccount.name}`,
          category: 'Transfer',
          amount: -amount,
          date: new Date()
        },
        {
          id: (Date.now() + 1).toString(),
          accountId: toAccountId,
          description: `Transfer from ${fromAccount.name}`,
          category: 'Transfer',
          amount: amount,
          date: new Date()
        }
      ];

      this.saveAccounts(accounts);
      this.saveTransactions([...transactions, ...newTransactions]);
    }
  }

  /**
   * Simulate a network refresh
   * 
   * Why:
   * - Returns accounts after a delay
   * - Demonstrates UX handling of async operations
   */
  refreshAccounts(): Account[] {
    return this.accountsSignal();
  }
}