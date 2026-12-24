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
});
