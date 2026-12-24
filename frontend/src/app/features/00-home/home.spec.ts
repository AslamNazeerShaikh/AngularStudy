import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LESSON_CATALOG } from '../../lesson-catalog';
import { Home } from './home';

describe('Home', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the home component', () => {
    const fixture = TestBed.createComponent(Home);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the hero heading', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const heading = fixture.nativeElement.querySelector('h1') as HTMLElement | null;
    expect(heading?.textContent?.trim()).toBe('Learn Angular, one feature at a time');
  });

  it('should render one link per delivered lesson', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const links = fixture.nativeElement.querySelectorAll('a[href^="/lessons/"]');
    expect(links.length).toBe(LESSON_CATALOG.length);
  });

  it('should link to Lesson 01 with its title and summary', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const link = fixture.nativeElement.querySelector(
      'a[href="/lessons/01-angular-basics"]',
    ) as HTMLAnchorElement | null;
    expect(link).toBeTruthy();
    expect(link?.textContent).toContain('Angular Basics');
    expect(link?.textContent).toContain(
      'Bootstrapping, components, templates, and your first signal.',
    );
  });
});
