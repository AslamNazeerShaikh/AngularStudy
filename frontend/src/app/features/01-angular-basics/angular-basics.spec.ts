import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AngularBasics } from './angular-basics';

function button(fixture: ComponentFixture<AngularBasics>, label: string): HTMLButtonElement {
  const match = Array.from(
    fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
  ).find((candidate) => candidate.textContent?.trim() === label);
  if (!match) throw new Error(`Button not found: ${label}`);
  return match;
}

describe('AngularBasics', () => {
  let fixture: ComponentFixture<AngularBasics>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AngularBasics],
    }).compileComponents();

    fixture = TestBed.createComponent(AngularBasics);
    fixture.detectChanges();
  });

  it('renders the heading and initial count', () => {
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Angular Basics');
    expect(fixture.nativeElement.querySelector('[data-testid="count"]')?.textContent?.trim()).toBe(
      '0',
    );
  });

  it('increments after clicking Add one twice', () => {
    button(fixture, 'Add one').click();
    fixture.detectChanges();
    button(fixture, 'Add one').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="count"]')?.textContent?.trim()).toBe(
      '2',
    );
  });

  it('resets to zero after an increment', () => {
    button(fixture, 'Add one').click();
    fixture.detectChanges();
    button(fixture, 'Reset').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="count"]')?.textContent?.trim()).toBe(
      '0',
    );
  });
});
