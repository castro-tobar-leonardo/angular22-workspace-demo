import {
  HttpErrorResponse,
  HttpHandlerFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { firstValueFrom, of, throwError } from 'rxjs';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('authInterceptor', () => {
  let accessToken: ReturnType<typeof vi.fn>;
  let clearSession: ReturnType<typeof vi.fn>;
  let navigate: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    accessToken = vi.fn();
    clearSession = vi.fn();
    navigate = vi.fn().mockResolvedValue(true);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: { accessToken, clearSession },
        },
        {
          provide: Router,
          useValue: { navigate },
        },
      ],
    });
  });

  function runInterceptor(request: HttpRequest<unknown>, next: HttpHandlerFn) {
    return TestBed.runInInjectionContext(() =>
      authInterceptor(request, next),
    );
  }

  it('should add the bearer token when a session exists', async () => {
    accessToken.mockReturnValue('test-token');
    let forwardedRequest: HttpRequest<unknown> | undefined;
    const next: HttpHandlerFn = (request) => {
      forwardedRequest = request;
      return of(new HttpResponse({ status: 200 }));
    };

    await firstValueFrom(
      runInterceptor(new HttpRequest('GET', '/workspace/items'), next),
    );

    expect(forwardedRequest?.headers.get('Authorization')).toBe(
      'Bearer test-token',
    );
  });

  it('should leave the request unchanged without a session', async () => {
    accessToken.mockReturnValue(null);
    let forwardedRequest: HttpRequest<unknown> | undefined;
    const next: HttpHandlerFn = (request) => {
      forwardedRequest = request;
      return of(new HttpResponse({ status: 200 }));
    };

    await firstValueFrom(
      runInterceptor(new HttpRequest('GET', '/workspace/items'), next),
    );

    expect(forwardedRequest?.headers.has('Authorization')).toBe(false);
  });

  it('should clear the session and redirect after a 401 response', async () => {
    accessToken.mockReturnValue('expired-token');
    const error = new HttpErrorResponse({ status: 401 });
    const next: HttpHandlerFn = () => throwError(() => error);

    await expect(
      firstValueFrom(
        runInterceptor(new HttpRequest('GET', '/workspace/items'), next),
      ),
    ).rejects.toBe(error);

    expect(clearSession).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith(['/login'], {
      queryParams: { expired: 'true' },
    });
  });
});
