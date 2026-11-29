import { AsyncPipe } from '@angular/common';
import { Component, Input, OnChanges, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith } from 'rxjs';
import { QuizService } from '../../services/quiz.service';

@Component({
  selector: 'app-lesson-quizzes', standalone: true, imports: [AsyncPipe, RouterLink],
  template: `
    @if (view | async; as state) {
      @if (state.loading) { <p class="mt-4" role="status">Loading quizzes…</p> }
      @else if (state.error) { <p class="mt-4" role="alert">Unable to load quizzes. <button class="btn btn-link" (click)="ngOnChanges()">Try again</button></p> }
      @else if (state.quizzes.length) {
        <section class="mt-4 border-top pt-3">
          <h3 class="h5">Lesson quizzes</h3>
          <ul class="list-group">
            @for (quiz of state.quizzes; track quiz._id) {
              <li class="list-group-item"><a [routerLink]="['/quizzes', quiz._id]" class="mainTextColor">{{quiz.title}}</a></li>
            }
          </ul>
        </section>
      }
    }
  `
})
export class LessonQuizzesComponent implements OnChanges {
  @Input({required: true}) course!: string;
  @Input({required: true}) lesson!: string;
  private readonly api = inject(QuizService);
  view?: ReturnType<typeof this.load>;
  ngOnChanges() { this.view = this.load(); }
  private load() {
    return this.api.lesson(this.course, this.lesson).pipe(
      map(quizzes => ({quizzes, loading: false, error: false})),
      catchError(() => of({quizzes: [], loading: false, error: true})),
      startWith({quizzes: [], loading: true, error: false})
    );
  }
}
