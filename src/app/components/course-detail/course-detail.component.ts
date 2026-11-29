import { CourseActionsComponent } from './course-actions.component';
import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { CatalogService, CourseDetail } from '../../services/catalog.service';
import { SET_RENDER_STATUS } from '../../services/render-status';

interface DetailView { course?: CourseDetail; message?: string }
@Component({
  standalone: true, imports: [AsyncPipe, RouterLink, CourseActionsComponent],
  templateUrl: './course-detail.component.html', styleUrl: './course-detail.component.scss'
})
export class CourseDetailComponent {
  useCoverFallback(event: Event) {
    const img = event.target as HTMLImageElement;
    const fallback = new URL('assets/post-3.jpg', img.baseURI).href;
    if (img.src !== fallback) img.src = fallback;
  }
  private readonly api = inject(CatalogService);
  private readonly setStatus = inject(SET_RENDER_STATUS, {optional: true});
  readonly view = inject(ActivatedRoute).paramMap.pipe(switchMap(params =>
    this.api.detail(params.get('id') || '').pipe(map((course): DetailView => ({course})),
      catchError(err => {
        const missing = err.status === 404 || err.status === 400;
        this.setStatus?.(missing ? 404 : 503);
        return of<DetailView>({message: missing ? 'Course not found.' : 'Unable to load this course. Please try again.'});
      }), startWith<DetailView>({}))
  ));
}
