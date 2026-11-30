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
    map(rows => {
      const sorted = rows.slice().sort((a,b) =>
        (this.api.lastVisit(b.course?._id || '')?.time || 0) - (this.api.lastVisit(a.course?._id || '')?.time || 0));
      const featured = sorted.find(item => item.available && item.course && item.progress.percent < 100 &&
        (item.progress.completedLessons > 0 || this.api.lastVisit(item.course._id))) ??
        sorted.find(item => item.available && item.course && item.progress.percent < 100);
      return { rows: featured ? [featured, ...sorted.filter(item => item !== featured)] : sorted,
        featured: featured?._id, loading:false, error:'' };
    }),
    catchError(err => of({rows: [], featured:undefined, loading: false, error: learningError(err, 'Please try again.')})),
    startWith({rows: [], featured:undefined, loading: true, error: ''})
  )));
  retry() { this.refresh.next(); }
}
