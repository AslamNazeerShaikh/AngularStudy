import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TemplateControlFlow } from './template-control-flow';

function advanceButton(
  fixture: ComponentFixture<TemplateControlFlow>,
  taskTitle: string,
): HTMLButtonElement {
  const match = Array.from(
    fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
  ).find((candidate) => candidate.getAttribute('aria-label')?.includes(taskTitle));
  if (!match) throw new Error(`Advance button not found: ${taskTitle}`);
  return match;
}

function taskRow(fixture: ComponentFixture<TemplateControlFlow>, taskTitle: string): HTMLElement {
  const match = Array.from(
    fixture.nativeElement.querySelectorAll('li') as NodeListOf<HTMLElement>,
  ).find((candidate) => candidate.textContent?.includes(taskTitle));
  if (!match) throw new Error(`Task row not found: ${taskTitle}`);
  return match;
}

function statusLabel(
  fixture: ComponentFixture<TemplateControlFlow>,
  taskTitle: string,
): string | undefined {
  return taskRow(fixture, taskTitle)
    .querySelector('[data-testid="status-label"]')
    ?.textContent?.trim();
}

describe('TemplateControlFlow', () => {
  let fixture: ComponentFixture<TemplateControlFlow>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TemplateControlFlow],
    }).compileComponents();

    fixture = TestBed.createComponent(TemplateControlFlow);
    fixture.detectChanges();
  });

  it('renders the heading, all three tasks, status labels, and initial progress', () => {
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain(
      'Template Control Flow',
    );
    expect(fixture.nativeElement.querySelectorAll('li').length).toBe(3);
    expect(fixture.nativeElement.textContent).toContain('Finish Lesson 01 basics');
    expect(fixture.nativeElement.textContent).toContain('Try @if, @for, and @switch');
    expect(fixture.nativeElement.textContent).toContain('Complete the Lesson 02 exercises');
    expect(statusLabel(fixture, 'Finish Lesson 01 basics')).toBe('Done');
    expect(statusLabel(fixture, 'Try @if, @for, and @switch')).toBe('In progress');
    expect(statusLabel(fixture, 'Complete the Lesson 02 exercises')).toBe('Todo');
    expect(fixture.nativeElement.querySelector('[data-testid="progress"]')?.textContent).toContain(
      '33%',
    );
    expect(fixture.nativeElement.textContent).toContain(
      'Use the Advance button on a task to move it to the next status.',
    );
    const progress = fixture.nativeElement.querySelector('[data-testid="progress"]');
    expect(progress?.getAttribute('aria-live')).toBe('polite');
    const doneLabel = taskRow(fixture, 'Finish Lesson 01 basics').querySelector(
      '[data-testid="status-label"]',
    );
    expect(doneLabel?.classList.contains('bg-emerald-100')).toBe(true);
    expect(doneLabel?.getAttribute('aria-live')).toBe('polite');
    const inProgressLabel = taskRow(fixture, 'Try @if, @for, and @switch').querySelector(
      '[data-testid="status-label"]',
    );
    expect(inProgressLabel?.classList.contains('bg-amber-100')).toBe(true);
    const todoLabel = taskRow(fixture, 'Complete the Lesson 02 exercises').querySelector(
      '[data-testid="status-label"]',
    );
    expect(todoLabel?.classList.contains('bg-slate-200')).toBe(true);
    const progressBar = fixture.nativeElement.querySelector(
      '[data-testid="progress-bar"]',
    ) as HTMLElement | null;
    expect(progressBar?.style.width).toBe('33%');
    expect(progressBar?.parentElement?.getAttribute('aria-hidden')).toBe('true');
  });

  it('moves an In progress task to Done and updates progress to 67 percent', () => {
    advanceButton(fixture, 'Try @if, @for, and @switch').click();
    fixture.detectChanges();

    expect(statusLabel(fixture, 'Try @if, @for, and @switch')).toBe('Done');
    expect(fixture.nativeElement.querySelector('[data-testid="progress"]')?.textContent).toContain(
      '67%',
    );
    const progressBar = fixture.nativeElement.querySelector(
      '[data-testid="progress-bar"]',
    ) as HTMLElement | null;
    expect(progressBar?.style.width).toBe('67%');
  });

  it('cycles a Done task back to Todo', () => {
    advanceButton(fixture, 'Finish Lesson 01 basics').click();
    fixture.detectChanges();

    expect(statusLabel(fixture, 'Finish Lesson 01 basics')).toBe('Todo');
  });

  it('shows the completion message when every task is done', () => {
    advanceButton(fixture, 'Try @if, @for, and @switch').click();
    fixture.detectChanges();
    advanceButton(fixture, 'Complete the Lesson 02 exercises').click();
    fixture.detectChanges();
    advanceButton(fixture, 'Complete the Lesson 02 exercises').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'All tasks are done. Nice work, you finished the Lesson 02 practice.',
    );
    expect(fixture.nativeElement.textContent).not.toContain(
      'Use the Advance button on a task to move it to the next status.',
    );
    expect(fixture.nativeElement.querySelector('[data-testid="progress"]')?.textContent).toContain(
      '100%',
    );
  });
});
