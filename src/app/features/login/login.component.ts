import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private expirationTimer?: ReturnType<typeof setTimeout>;

  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly sessionExpired = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  ngOnInit(): void {
    this.authService.restoreSession();

    if (this.authService.accessToken()) {
      void this.router.navigate(['/workspace']);
      return;
    }

    if (this.route.snapshot.queryParamMap.get('expired') === 'true') {
      this.sessionExpired.set(true);
      this.expirationTimer = setTimeout(() => {
        this.sessionExpired.set(false);
      }, 4000);
    }
  }

  ngOnDestroy(): void {
    if (this.expirationTimer) {
      clearTimeout(this.expirationTimer);
    }
  }

  submit(): void {
    this.errorMessage.set(null);

    if (this.form.invalid || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.getRawValue();
    this.isSubmitting.set(true);

    this.authService
      .login(email, password)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          void this.router.navigate(['/workspace']);
        },
        error: (err: HttpErrorResponse) => {
          const message =
            err.status === 401
              ? 'Credenciales inválidas.'
              : 'No se pudo iniciar sesión. Verifica la conexión con la API.';
          this.errorMessage.set(message);
        },
      });
  }
}