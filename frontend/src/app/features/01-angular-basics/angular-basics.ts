import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-angular-basics',
  templateUrl: './angular-basics.html',
  styleUrl: './angular-basics.css',
})
export class AngularBasics {
  protected readonly count = signal(0);

  protected increment(): void {
    this.count.set(this.count() + 1);
  }

  protected reset(): void {
    this.count.set(0);
  }
}
