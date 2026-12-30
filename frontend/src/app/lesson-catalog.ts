import { Type } from '@angular/core';

export interface LessonSummary {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly loadComponent: () => Promise<Type<unknown>>;
}

export const LESSON_CATALOG: readonly LessonSummary[] = [
  {
    id: '01-angular-basics',
    title: 'Angular Basics',
    summary: 'Bootstrapping, components, templates, and your first signal.',
    loadComponent: () =>
      import('./features/01-angular-basics/angular-basics').then((module) => module.AngularBasics),
  },
  {
    id: '02-template-control-flow',
    title: 'Template Control Flow',
    summary: 'Conditional blocks, lists, and dynamic classes and styles.',
    loadComponent: () =>
      import('./features/02-template-control-flow/template-control-flow').then(
        (module) => module.TemplateControlFlow,
      ),
  },
];
