import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Subject, throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { LoginResponse } from '../../core/auth/auth.models';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let login: ReturnType<typeof vi.fn>;
  let navigate: ReturnType<typeof vi.fn>;

  const response: LoginResponse = {
    accessToken: 'test-token',
    user: {
      id: 'user-1',
      email: 'user@example.com',
      roles: ['user'],
    },
  };

  beforeEach(async () => {
    login = vi.fn();
    navigate = vi.fn().mockResolvedValue(true);

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        {
          provide: AuthService,
          useValue: { login },
        },
        {
          provide: Router,
          useValue: { navigate },
        },
      ],
    }).compileComponents();

    component = TestBed.createComponent(LoginComponent).componentInstance;
  });

  it('should not submit an invalid form', () => {
    component.submit();

    expect(component.form.touched).toBe(true);
    expect(login).not.toHaveBeenCalled();
  });

  it('should submit valid credentials and navigate to workspace', () => {
    const loginResult = new Subject<LoginResponse>();
    login.mockReturnValue(loginResult.asObservable());
    component.form.setValue({
      email: response.user.email,
      password: 'password',
    });

    component.submit();

    expect(login).toHaveBeenCalledWith(response.user.email, 'password');
    expect(component.isSubmitting()).toBe(true);

    loginResult.next(response);
    loginResult.complete();

    expect(component.isSubmitting()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/workspace']);
  });

  it.each([
    {
      status: 401,
      message: 'Credenciales inválidas.',
    },
    {
      status: 500,
      message: 'No se pudo iniciar sesión. Verifica la conexión con la API.',
    },
  ])('should show the correct error for status $status', ({ status, message }) => {
    login.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status })),
    );
    component.form.setValue({
      email: response.user.email,
      password: 'password',
    });

    component.submit();

    expect(component.errorMessage()).toBe(message);
    expect(component.isSubmitting()).toBe(false);
  });
});
