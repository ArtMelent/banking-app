import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent {
  errorMessage = signal('');
  isLoading = signal(false);

  loginForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  onSubmit(): void {
    this.errorMessage.set('');

    if (this.loginForm.invalid) {
      this.errorMessage.set('Please fill in all fields correctly.');
      return;
    }

    this.isLoading.set(true);

    // Simulate network delay
    setTimeout(() => {
      const { email, password } = this.loginForm.value;

      if (this.authService.login(email, password)) {
        this.router.navigate(['/accounts']);
      } else {
        this.errorMessage.set('Invalid email or password. Try test@bank.com / 123456');
        this.isLoading.set(false);
      }
    }, 500);
  }
}