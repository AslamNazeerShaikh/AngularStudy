import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LESSON_CATALOG } from '../../lesson-catalog';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly lessons = LESSON_CATALOG;
}
