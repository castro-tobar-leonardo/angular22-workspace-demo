import { TestBed } from '@angular/core/testing';
import { AboutComponent } from './about.component';

describe('AboutComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AboutComponent],
    }).compileComponents();
  });

  it('should render the example content', () => {
    const fixture = TestBed.createComponent(AboutComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toContain(
      'Angular Workspace Demo',
    );
    expect(element.querySelectorAll('p').length).toBeGreaterThan(1);
  });
});
