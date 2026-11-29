import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, catchError, map, of, startWith, switchMap } from 'rxjs';
import { LearningService, learningError } from '../../../services/learning.service';

@Component({
  selector: 'app-reviews', standalone: true, imports: [AsyncPipe, RouterLink],
  templateUrl: './reviews.component.html'
})
export class ReviewsComponent {
  private readonly api = inject(LearningService);
  private readonly refresh = new BehaviorSubject<void>(undefined);
  readonly view = this.refresh.pipe(switchMap(() => this.api.myReviews().pipe(
    map(rows => ({rows, loading: false, error: ''})),
    catchError(err => of({rows: [], loading: false, error: learningError(err, 'Please try again.')})),
    startWith({rows: [], loading: true, error: ''})
  )));
  retry() { this.refresh.next(); }
}
