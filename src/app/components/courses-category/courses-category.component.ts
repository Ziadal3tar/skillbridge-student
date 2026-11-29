import { inject } from '@angular/core';
import { catchError, map, of } from 'rxjs';
import { CatalogService } from '../../services/catalog.service';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { CarouselModule } from 'ngx-owl-carousel-o';

@Component({
  selector: 'app-courses-category',
  standalone: true,
  imports: [RouterLink, CarouselModule,CommonModule],
  templateUrl: './courses-category.component.html',
  styleUrl: './courses-category.component.scss'
})
export class CoursesCategoryComponent {

  readonly categories = inject(CatalogService).list('', '', 1, 1).pipe(
    map(data => data.categories), catchError(() => of([] as string[]))
  );


  customOptions: any = {
    loop: false,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: true,
    navSpeed: 700,
    navText: [
      ' <i class="bi bi-caret-left-fill "></i> ',
      '<i class="bi bi-caret-right-fill "></i>',
    ],
    responsive: {
      0: {
        items: 1,
      },
      400: {
        items: 2,
      },
      740: {
        items: 3,
      },
      940: {
        items: 4,
      },
      1200: {
        items: 4,
      },
    },
    nav: true,
  };
}
