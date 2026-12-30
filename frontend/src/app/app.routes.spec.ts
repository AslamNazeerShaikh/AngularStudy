import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

describe('routes', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('renders home at the root route', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/');
    expect(harness.routeNativeElement?.textContent).toContain(
      'Learn Angular, one feature at a time',
    );
  });

  it('redirects unknown URLs to home', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/not-a-real-page');
    expect(harness.routeNativeElement?.textContent).toContain(
      'Learn Angular, one feature at a time',
    );
  });

  it('renders Lesson 01 at /lessons/01-angular-basics', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/lessons/01-angular-basics');
    expect(harness.routeNativeElement?.textContent).toContain('Angular Basics');
    expect(
      harness.routeNativeElement?.querySelector('[data-testid="count"]')?.textContent?.trim(),
    ).toBe('0');
  });

  it('renders Lesson 02 at /lessons/02-template-control-flow', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/lessons/02-template-control-flow');
    expect(harness.routeNativeElement?.textContent).toContain('Template Control Flow');
    expect(harness.routeNativeElement?.textContent).toContain('Try @if, @for, and @switch');
    expect(
      harness.routeNativeElement?.querySelector('[data-testid="progress"]')?.textContent,
    ).toContain('33%');
  });
});
