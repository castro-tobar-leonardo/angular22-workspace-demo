import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should expose login and workspace links', () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const links = element.querySelectorAll<HTMLAnchorElement>('a');

    expect(links[0].textContent?.trim()).toBe('Angular-Workspace-Demo');
    expect(links[0].getAttribute('href')).toBe('/login');
    expect(links[1].textContent?.trim()).toBe('about');
    expect(links[1].getAttribute('href')).toBe('/about');
    expect(links[2].textContent?.trim()).toBe('workspace');
    expect(links[2].getAttribute('href')).toBe('/workspace');
  });
});
