import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_CONFIG } from '../config/app-config.token';
import { LoginResponse } from './auth.models';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  const response: LoginResponse = {
    accessToken: 'test-token',
    user: {
      id: 'user-1',
      email: 'user@example.com',
      roles: ['user'],
    },
  };

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: APP_CONFIG,
          useValue: { apiBaseUrl: 'http://localhost:3000' },
        },
      ],
    });

    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should update authentication state after a successful login', () => {
    let received: LoginResponse | undefined;

    service.login(response.user.email, 'password').subscribe((result) => {
      received = result;
    });

    const request = httpTesting.expectOne('http://localhost:3000/auth/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      email: response.user.email,
      password: 'password',
    });
    request.flush(response);

    expect(received).toEqual(response);
    expect(service.accessToken()).toBe(response.accessToken);
    expect(service.user()).toEqual(response.user);
    expect(service.isAuthenticated()).toBe(true);
    expect(sessionStorage.getItem('auth.accessToken')).toBe(
      response.accessToken,
    );
  });

  it('should clear the access token and user', () => {
    service.login(response.user.email, 'password').subscribe();
    httpTesting.expectOne('http://localhost:3000/auth/login').flush(response);

    service.clearSession();

    expect(service.accessToken()).toBeNull();
    expect(service.user()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem('auth.accessToken')).toBeNull();
  });

  it('should restore the access token from session storage', () => {
    sessionStorage.setItem('auth.accessToken', response.accessToken);

    service.restoreSession();

    expect(service.accessToken()).toBe(response.accessToken);
    expect(service.isAuthenticated()).toBe(true);
  });
});
