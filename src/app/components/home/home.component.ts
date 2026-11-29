import { Component } from '@angular/core';

import { EventsComponent } from '../events/events.component';
import { FeedbackComponent } from '../feedback/feedback.component';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { DisplayCoursesComponent } from '../display-courses/display-courses.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [EventsComponent, FeedbackComponent, FooterComponent, HeaderComponent, DisplayCoursesComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {}
