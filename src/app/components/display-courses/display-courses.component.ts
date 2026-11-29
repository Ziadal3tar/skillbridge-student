import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, combineLatest, map, of, startWith, Subject, switchMap } from 'rxjs';
import { Catalog, CatalogService } from '../../services/catalog.service';
import { CourseComponent } from '../course/course.component';

interface CatalogView { loading?: boolean; error?: boolean; data?: Catalog }

@Component({
  selector: 'app-display-courses', standalone: true, imports: [AsyncPipe, FormsModule, RouterLink, CourseComponent],
  templateUrl: './display-courses.component.html', styleUrl: './display-courses.component.scss'
})
export class DisplayCoursesComponent {
  private readonly api = inject(CatalogService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly full = this.route.snapshot.data['catalog'] === true;
  sort = 'newest';
  keyword = '';
  category = '';
  private readonly refresh = new Subject<void>();
  readonly view = combineLatest([this.route.queryParamMap, this.refresh.pipe(startWith(undefined))]).pipe(switchMap(([params]) => {
    this.keyword = this.full ? (params.get('q') || '') : '';
    this.category = this.full ? (params.get('category') || '') : '';
    this.sort = params.get('sort') === 'rating' ? 'rating' : 'newest';
    const page = this.full ? Math.min(9999999, Math.max(1, Math.trunc(Number(params.get('page')) || 1))) : 1;
    return this.api.list(this.keyword, this.category, page, this.full ? 12 : 4, this.sort).pipe(
      map((data): CatalogView => ({data})),
      catchError(() => of<CatalogView>({error: true})), startWith<CatalogView>({loading: true})
    );
  }));
  reload() { this.refresh.next(); }
  clearFilters() {
    this.keyword = this.category = '';
    this.search();
  }
  search(page = 1) {
    void this.router.navigate(['/courses'], {queryParams: {sort:this.sort === 'rating' ? 'rating' : null, q: this.keyword.trim() || null, category: this.category || null, page: page > 1 ? page : null}});
  }
}
