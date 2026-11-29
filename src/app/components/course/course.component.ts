import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseCard } from '../../services/catalog.service';

@Component({
  selector: 'app-course', standalone: true, imports: [RouterLink],
  templateUrl: './course.component.html', styleUrl: './course.component.scss'
})
export class CourseComponent { @Input() course?: CourseCard; }
