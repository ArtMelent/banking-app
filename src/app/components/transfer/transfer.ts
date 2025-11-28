import { Component, OnInit, signal, computed } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AccountService, Account } from '../../services/account';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './transfer.html',
  styleUrls: ['./transfer.scss']
})
export class TransferComponent implements OnInit {
  successMessage = signal('');
  errorMessage = signal('');
  isProcessing = signal(false);

  allAccounts = signal<Account[]>([]);
  fromAccount = signal<Account | undefined>(undefined);

  transferForm: FormGroup;

  toAccountOptions = computed(() => {
    const fromId = this.transferForm.get('fromAccountId')?.value;
    return this.allAccounts().filter(a => a.id !== fromId);
  });

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private accountService: AccountService
  ) {
    this.transferForm = this.fb.group(
      {
        fromAccountId: [{ value: '', disabled: true }, Validators.required],
        toAccountId: ['', Validators.required],
        amount: ['', [Validators.required, Validators.min(0.01)]],
        note: ['']
      },
      { validators: this.crossFieldValidator }
    );
  }

  ngOnInit(): void {
    this.loadAccounts();
    this.route.paramMap.subscribe(params => {
      const accountId = params.get('id');
      if (accountId) {
        this.transferForm.get('fromAccountId')?.enable();
        this.transferForm.patchValue({ fromAccountId: accountId });
        this.onFromAccountChange();
      }
    });
  }

  private loadAccounts(): void {
    const accounts = this.accountService.getAccounts();
    this.allAccounts.set(accounts);
  }

  onFromAccountChange(): void {
    const fromAccountId = this.transferForm.get('fromAccountId')?.value;
    const account = this.allAccounts().find(a => a.id === fromAccountId);
    this.fromAccount.set(account);
  }

  private crossFieldValidator(group: AbstractControl): ValidationErrors | null {
    const fromId = group.get('fromAccountId')?.value;
    const toId = group.get('toAccountId')?.value;

    if (!fromId || !toId) {
      return null;
    }

    if (fromId === toId) {
      return { sameAccount: true };
    }

    return null;
  }

  onSubmit(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.transferForm.invalid) {
      this.errorMessage.set('Please fill in all required fields correctly.');
      return;
    }

    const { fromAccountId, toAccountId, amount, note } = this.transferForm.value;
    const fromAcc = this.allAccounts().find(a => a.id === fromAccountId);

    // Validate sufficient balance
    if (fromAcc && fromAcc.balance < amount) {
      this.errorMessage.set(`Insufficient balance. Available: €${fromAcc.balance}`);
      return;
    }

    this.isProcessing.set(true);

    // Simulate processing delay
    setTimeout(() => {
      this.accountService.transferMoney(fromAccountId, toAccountId, amount, note);
      this.isProcessing.set(false);
      this.successMessage.set(`Transfer of €${amount} completed successfully!`);

      // Redirect after success
      setTimeout(() => {
        this.router.navigate(['/accounts', fromAccountId, 'transactions']);
      }, 1500);
    }, 800);
  }

  goBack(): void {
    this.router.navigate(['/accounts', this.transferForm.get('fromAccountId')?.value, 'transactions']);
  }

  get fromAccountErrorMessage(): string {
    const control = this.transferForm.get('fromAccountId');
    if (control?.hasError('required')) {
      return 'From account is required';
    }
    return '';
  }

  get toAccountErrorMessage(): string {
    const control = this.transferForm.get('toAccountId');
    if (control?.hasError('required')) {
      return 'To account is required';
    }
    if (this.transferForm.hasError('sameAccount')) {
      return 'Cannot transfer to the same account';
    }
    return '';
  }

  get amountErrorMessage(): string {
    const control = this.transferForm.get('amount');
    if (control?.hasError('required')) {
      return 'Amount is required';
    }
    if (control?.hasError('min')) {
      return 'Amount must be greater than 0';
    }
    return '';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }
}