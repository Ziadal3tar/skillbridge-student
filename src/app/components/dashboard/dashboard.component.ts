import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component } from '@angular/core';
import { ProfileComponent } from "../dashboard-components/profile/profile.component";
import { EnrolledComponent } from "../dashboard-components/enrolled/enrolled.component";
import { ReviewsComponent } from "../dashboard-components/reviews/reviews.component";
import { MyQuizAttemptsComponent } from "../dashboard-components/my-quiz-attempts/my-quiz-attempts.component";
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [ProfileComponent, EnrolledComponent, ReviewsComponent, MyQuizAttemptsComponent, CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  readonly tabs = [
    { key: 'profile', label: 'My Profile', icon: 'bi-person-fill' },
    { key: 'enrolled', label: 'My Courses', icon: 'bi-mortarboard-fill' },
    { key: 'reviews', label: 'My Reviews', icon: 'bi-star-fill' },
    { key: 'quiz', label: 'My Quiz Attempts', icon: 'bi-view-stacked' }
  ];
  tap = 'enrolled';

  constructor(readonly session: AuthService, route: ActivatedRoute) {
    route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const tab = params.get('tab');
      this.tap = this.tabs.find(item => item.key === tab)?.key ?? 'enrolled';
    });
  }
}
