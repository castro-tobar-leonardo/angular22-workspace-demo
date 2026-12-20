import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { LoginResponse } from '../../core/auth/auth.models';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let login: ReturnType<typeof vi.fn>;
  let navigate: ReturnType<typeof vi.fn>;
  let accessToken: ReturnType<typeof vi.fn>;
  let restoreSession: ReturnType<typeof vi.fn>;
  let expired: boolean;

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
    accessToken = vi.fn().mockReturnValue(null);
    restoreSession = vi.fn();
    expired = false;

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        {
          provide: AuthService,
          useValue: { login, accessToken, restoreSession },
        },
        {
          provide: Router,
          useValue: { navigate },
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: {
                get: (key: string) => (key === 'expired' && expired ? 'true' : null),
              },
            },
          },
        },
      ],
    }).compileComponents();

    component = TestBed.createComponent(LoginComponent).componentInstance;
  });

  it('should restore the session and redirect to workspace when a token exists', () => {
    accessToken.mockReturnValue('stored-token');

    component.ngOnInit();

    expect(restoreSession).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith(['/workspace']);
  });

  it('should show a temporary session expired popup', () => {
    vi.useFakeTimers();
    expired = true;

    component.ngOnInit();

    expect(component.sessionExpired()).toBe(true);
    vi.advanceTimersByTime(4000);
    expect(component.sessionExpired()).toBe(false);
    vi.useRealTimers();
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
