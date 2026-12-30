import { Component, signal } from '@angular/core';

type TaskStatus = 'todo' | 'doing' | 'done';

interface PracticeTask {
  readonly id: string;
  readonly title: string;
  readonly status: TaskStatus;
}

@Component({
  selector: 'app-template-control-flow',
  templateUrl: './template-control-flow.html',
  styleUrl: './template-control-flow.css',
})
export class TemplateControlFlow {
  protected readonly tasks = signal<PracticeTask[]>([
    { id: 'basics', title: 'Finish Lesson 01 basics', status: 'done' },
    { id: 'control-flow', title: 'Try @if, @for, and @switch', status: 'doing' },
    { id: 'exercises', title: 'Complete the Lesson 02 exercises', status: 'todo' },
  ]);

  protected progress(): number {
    const current = this.tasks();
    if (current.length === 0) return 0;
    const doneCount = current.filter((task) => task.status === 'done').length;
    return Math.round((doneCount / current.length) * 100);
  }

  protected allDone(): boolean {
    return this.tasks().length > 0 && this.tasks().every((task) => task.status === 'done');
  }

  protected advance(taskId: string): void {
    this.tasks.set(
      this.tasks().map((task) => {
        if (task.id !== taskId) return task;
        const nextStatus: TaskStatus =
          task.status === 'todo' ? 'doing' : task.status === 'doing' ? 'done' : 'todo';
        return { ...task, status: nextStatus };
      }),
    );
  }
}
