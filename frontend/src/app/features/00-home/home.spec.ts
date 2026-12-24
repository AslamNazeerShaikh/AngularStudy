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
});
