import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, Subject, switchMap } from 'rxjs';
import { CommunityService, LearningEvent } from '../../services/community.service';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [AsyncPipe, DatePipe, RouterLink],
  templateUrl: './events.component.html',
  styleUrl: './events.component.scss'
})
export class EventsComponent {
  private readonly api = inject(CommunityService);
  private readonly refresh = new Subject<void>();
  readonly full = inject(ActivatedRoute).snapshot.routeConfig?.path === 'events';
  readonly view = this.refresh.pipe(startWith(undefined), switchMap(() => this.api.events().pipe(
    map(events => ({ events: this.full ? events : events.slice(0, 3), loading: false, error: false })),
    startWith({ events: [] as LearningEvent[], loading: true, error: false }),
    catchError(() => of({ events: [] as LearningEvent[], loading: false, error: true }))
  )));
  reload() { this.refresh.next(); }
}
