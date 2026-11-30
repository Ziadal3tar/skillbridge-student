import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, combineLatest, map, of, startWith, Subject, switchMap } from 'rxjs';
import { CommunityService, LearningEvent } from '../../services/community.service';
import { SET_RENDER_STATUS } from '../../services/render-status';

@Component({
  standalone: true,
  imports: [AsyncPipe, DatePipe, RouterLink],
  template: `
    <main class="mainPadding community-section">
      <a routerLink="/events">← Upcoming events</a>
      @if (view | async; as state) {
        @if (state.event; as event) {
          <article class="community-card event-detail">
            <span class="community-chip">{{event.format === 'online' ? 'Online' : 'In person'}}</span>
            <h1>{{event.title}}</h1>
            @if (event.image) { <img [src]="event.image" alt="" class="w-100 rounded object-fit-cover mb-3" style="aspect-ratio: 16/7"> }
            <dl>
              <dt>Starts</dt><dd><time [attr.datetime]="event.startsAt">{{event.startsAt | date:'medium':'UTC'}} UTC</time></dd>
              <dt>Ends</dt><dd><time [attr.datetime]="event.endsAt">{{event.endsAt | date:'medium':'UTC'}} UTC</time></dd>
              @if (event.location) { <dt>Venue</dt><dd>{{event.location}}</dd> }
            </dl>
            <p class="event-description">{{event.description}}</p>
            @if (event.ended) { <p class="community-empty">This event has ended.</p> }
            @else if (event.actionUrl) {
              <a class="btn mainBgColor" [href]="event.actionUrl" target="_blank" rel="noopener noreferrer">
                {{event.format === 'online' ? 'Open event link' : 'Open registration'}} <span aria-hidden="true">↗</span>
                <span class="visually-hidden">(opens in a new tab)</span>
              </a>
            }
          </article>
        } @else if (state.message) {
          <p class="alert alert-danger mt-3" role="alert">{{state.message}}</p>
          @if (!state.missing) { <button class="btn btn-outline-secondary" (click)="reload()">Try again</button> }
        }
        @else { <p class="mt-3" role="status">Loading event…</p> }
      }
    </main>`,
  styles: [`.event-detail { max-width: 58rem; margin: 1rem auto; padding:clamp(1rem,4vw,3.2rem); }
    h1, dl, .event-description { margin-block: .9rem; } .event-description { white-space: pre-wrap; }
    dl { padding:1rem 1.2rem; background:var(--sb-soft); border-radius:.8rem; } dt { font-weight: 750; } dd { color: var(--sb-muted); } .btn { margin-top: .65rem; }`]
})
export class EventDetailComponent {
  private readonly api = inject(CommunityService);
  private readonly setStatus = inject(SET_RENDER_STATUS, { optional: true });
  private readonly refresh = new Subject<void>();
  readonly view = combineLatest([inject(ActivatedRoute).paramMap, this.refresh.pipe(startWith(undefined))])
    .pipe(switchMap(([params]) => this.api.event(params.get('id') || '').pipe(
    map((event): { event?: LearningEvent; message?: string; missing?: boolean } => ({ event })),
    startWith({ event: undefined, message: undefined, missing: undefined }),
    catchError(error => {
      const missing = error.status === 404;
      this.setStatus?.(missing ? 404 : 503);
      return of({ event: undefined, missing, message: missing ? 'Event not found.' : 'Unable to load the event.' });
    })
  )));
  reload() { this.refresh.next(); }
}
