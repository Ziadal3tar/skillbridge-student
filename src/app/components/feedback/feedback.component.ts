import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, Subject, switchMap } from 'rxjs';
import { CommunityService, HomeFeedback } from '../../services/community.service';

@Component({
  selector: 'app-feedback',
  standalone: true,
  imports: [AsyncPipe, RouterLink],
  templateUrl: './feedback.component.html',
  styleUrl: './feedback.component.scss'
})
export class FeedbackComponent {
  private readonly api = inject(CommunityService);
  private readonly refresh = new Subject<void>();
  readonly view = this.refresh.pipe(startWith(undefined), switchMap(() => this.api.feedback().pipe(
    map(reviews => ({ reviews, loading: false, error: false })),
    startWith({ reviews: [] as HomeFeedback[], loading: true, error: false }),
    catchError(() => of({ reviews: [] as HomeFeedback[], loading: false, error: true }))
  )));
  reload() { this.refresh.next(); }
}
