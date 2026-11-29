import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseCard } from '../../services/catalog.service';

@Component({
  selector: 'app-course', standalone: true, imports: [RouterLink],
  templateUrl: './course.component.html', styleUrl: './course.component.scss'
})
export class CourseComponent {  useCoverFallback(event: Event) {
    const img = event.target as HTMLImageElement;
    const fallback = new URL('assets/post-3.jpg', img.baseURI).href;
    if (img.src !== fallback) img.src = fallback;
  }
 @Input() course?: CourseCard; }
