import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { BehaviorSubject, catchError, map, of, startWith, switchMap } from 'rxjs';
import { QuizService } from '../../../services/quiz.service';

@Component({
  selector: 'app-my-quiz-attempts', standalone: true, imports: [AsyncPipe, DatePipe],
  templateUrl: './my-quiz-attempts.component.html', styleUrl: './my-quiz-attempts.component.scss'
})
export class MyQuizAttemptsComponent {
  private readonly api = inject(QuizService);
  private readonly reload = new BehaviorSubject<void>(undefined);
  readonly view = this.reload.pipe(switchMap(() => this.api.history().pipe(
    map(rows => ({rows, loading: false, error: false})),
    catchError(() => of({rows: [], loading: false, error: true})),
    startWith({rows: [], loading: true, error: false})
  )));
  retry() { this.reload.next(); }
}
