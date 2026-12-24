import { Type } from '@angular/core';

export interface LessonSummary {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly loadComponent: () => Promise<Type<unknown>>;
}

export const LESSON_CATALOG: readonly LessonSummary[] = [];
