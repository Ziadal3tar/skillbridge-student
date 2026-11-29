import { TakeQuizComponent } from './components/take-quiz/take-quiz.component';
import { LearnComponent } from './components/learn/learn.component';
import { DisplayCoursesComponent } from './components/display-courses/display-courses.component';
import { CourseDetailComponent } from './components/course-detail/course-detail.component';
import { authGuard } from './services/auth.guard';
import { Routes } from '@angular/router';
import { RegistrationsComponent } from './components/registrations/registrations.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { HomeComponent } from './components/home/home.component';
import { AboutComponent } from './taps/about/about.component';
import { EventsComponent } from './components/events/events.component';
import { EventDetailComponent } from './components/events/event-detail.component';
export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'signup', component: RegistrationsComponent },
  { path: 'register', component: RegistrationsComponent },
  { path: 'dashboard', canActivate: [authGuard], component: DashboardComponent },
  { path: 'courses', component: DisplayCoursesComponent, data: { catalog: true } },
  { path: 'quizzes/:id', canActivate: [authGuard], component: TakeQuizComponent },
  { path: 'learn/:id', canActivate: [authGuard], component: LearnComponent },
  { path: 'courses/:id', component: CourseDetailComponent },
  { path: 'home', component: HomeComponent },
  { path: 'aboutUs', component: AboutComponent },
  { path: 'contact', redirectTo: 'aboutUs', pathMatch: 'full' },
  { path: 'profile', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'events', component: EventsComponent },
  { path: 'events/:id', component: EventDetailComponent },
  { path: 'shop', redirectTo: 'courses', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' },
];
