import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, catchError, map, of, startWith, switchMap } from 'rxjs';
import { LearningService, learningError } from '../../../services/learning.service';

@Component({
  selector: 'app-enrolled', standalone: true, imports: [AsyncPipe, RouterLink],
  templateUrl: './enrolled.component.html'
})
export class EnrolledComponent {
  readonly api = inject(LearningService);
  private readonly refresh = new BehaviorSubject<void>(undefined);
  readonly view = this.refresh.pipe(switchMap(() => this.api.myCourses().pipe(
    map(rows => ({rows: rows.slice().sort((a,b) => (this.api.lastVisit(b.course?._id || '')?.time || 0) - (this.api.lastVisit(a.course?._id || '')?.time || 0)), loading: false, error: ''})),
    catchError(err => of({rows: [], loading: false, error: learningError(err, 'Please try again.')})),
    startWith({rows: [], loading: true, error: ''})
  )));
  retry() { this.refresh.next(); }
}
