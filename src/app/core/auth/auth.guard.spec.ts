import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('authGuard', () => {
  let isAuthenticated: ReturnType<typeof vi.fn>;
  let createUrlTree: ReturnType<typeof vi.fn>;
  let loginTree: UrlTree;

  beforeEach(() => {
    isAuthenticated = vi.fn();
    createUrlTree = vi.fn();
    loginTree = {} as UrlTree;

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: { isAuthenticated },
        },
        {
          provide: Router,
          useValue: { createUrlTree },
        },
      ],
    });
  });

  function runGuard(): boolean | UrlTree {
    return TestBed.runInInjectionContext(() =>
      authGuard(
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    ) as boolean | UrlTree;
  }

  it('should allow navigation when the user is authenticated', () => {
    isAuthenticated.mockReturnValue(true);

    expect(runGuard()).toBe(true);
    expect(createUrlTree).not.toHaveBeenCalled();
  });

  it('should redirect to login when the user is not authenticated', () => {
    isAuthenticated.mockReturnValue(false);
    createUrlTree.mockReturnValue(loginTree);

    expect(runGuard()).toBe(loginTree);
    expect(createUrlTree).toHaveBeenCalledWith(['/login']);
  });
});
