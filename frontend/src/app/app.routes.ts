import { Routes } from '@angular/router';
import { LESSON_CATALOG } from './lesson-catalog';

export const routes: Routes = [
  {
    path: '',
    title: 'Angular Study',
    loadComponent: () => import('./features/00-home/home').then((m) => m.Home),
  },
  ...LESSON_CATALOG.map((lesson) => ({
    path: `lessons/${lesson.id}`,
    title: `${lesson.title} · Angular Study`,
    data: { lessonId: lesson.id },
    loadComponent: lesson.loadComponent,
  })),
  { path: '**', redirectTo: '' },
];
