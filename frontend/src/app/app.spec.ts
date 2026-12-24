import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { LESSON_CATALOG } from './lesson-catalog';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the brand link to home', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const brand = fixture.nativeElement.querySelector('header a[href="/"]') as
      | HTMLAnchorElement
      | null;
    expect(brand?.textContent?.trim()).toBe('Angular Study');
  });

  it('should render a skip link to the main content', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const skipLink = fixture.nativeElement.querySelector(
      'a[href="#main-content"]',
    ) as HTMLAnchorElement | null;
    expect(skipLink?.textContent?.trim()).toBe('Skip to content');
  });

  it('should render the main content landmark', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('main#main-content')).toBeTruthy();
  });

  it('should render one navigation link per delivered lesson', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const links = fixture.nativeElement.querySelectorAll(
      'nav[aria-label="Lessons"] a[href^="/lessons/"]',
    );
    expect(links.length).toBe(LESSON_CATALOG.length);
  });

  it('should render a navigation link to Lesson 01', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const link = fixture.nativeElement.querySelector(
      'nav[aria-label="Lessons"] a[href="/lessons/01-angular-basics"]',
    ) as HTMLAnchorElement | null;
    expect(link?.textContent?.trim()).toBe('Angular Basics');
  });
});
