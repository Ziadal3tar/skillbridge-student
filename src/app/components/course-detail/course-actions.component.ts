import { ChangeDetectorRef, Component, Input, afterNextRender, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { LearningService, Rating, learningError } from '../../services/learning.service';

@Component({
  selector: 'app-course-actions', standalone: true, imports: [RouterLink, FormsModule],
  templateUrl: './course-actions.component.html'
})
export class CourseActionsComponent {
  @Input({ required: true }) courseId!: string;
  @Input({ required: true }) rating!: Rating;
  private readonly change = inject(ChangeDetectorRef);
  readonly session = inject(AuthService);
  private readonly api = inject(LearningService);
  ready = false;
  enrolled = false;
  reviewed = false;
  checked = false;
  loading = false;
  busy = false;
  error = '';
  reviewsError = '';
  notice = '';
  stars = 5;
  comment = '';
  reviews: { _id: string; rating: number; comment?: string; student: { name: string } | null }[] = [];

  constructor() {
    afterNextRender(() => { this.ready = true; this.change.markForCheck(); void this.check(); void this.loadReviews(); });
  }

  async check() {
    if (!this.session.token()) return;
    this.loading = true;
    this.error = '';
    try {
      const user = this.session.user() || (await firstValueFrom(this.session.currentUser())).user;
      if (user.role === 'student') {
        this.enrolled = (await firstValueFrom(this.api.enrollment(this.courseId))).enrolled;
        if (this.enrolled) this.reviewed = (await firstValueFrom(this.api.myReviews())).some(row => row.course?._id === this.courseId);
      }
      this.checked = true;
    } catch (err) {
      this.error = learningError(err, 'Unable to load your enrollment. Please try again.');
    } finally {
      this.loading = false;
      this.change.markForCheck();
    }
  }

  async enroll() {
    if (this.busy) return;
    this.busy = true;
    this.error = '';
    try {
      await firstValueFrom(this.api.enroll(this.courseId));
      this.enrolled = true;
      this.notice = 'You are enrolled.';
    } catch (err) {
      this.error = learningError(err, 'Unable to enroll. Please try again.');
    } finally {
      this.busy = false;
      this.change.markForCheck();
    }
  }

  async submitReview() {
    if (this.busy || this.reviewed) return;
    this.busy = true;
    this.error = '';
    try {
      this.rating = await firstValueFrom(this.api.review(this.courseId, this.stars, this.comment));
      this.reviewed = true;
      this.notice = 'Your review was saved.';
      await this.loadReviews();
    } catch (err) {
      this.error = learningError(err, 'Unable to save your review.');
      if ((err as {status?: number}).status === 409) this.reviewed = true;
    } finally {
      this.busy = false;
      this.change.markForCheck();
    }
  }

  private async loadReviews() {
    try {
      this.reviews = await firstValueFrom(this.api.publicReviews(this.courseId));
    } catch {
      this.reviewsError = 'Reviews are temporarily unavailable.';
    } finally {
      this.change.markForCheck();
    }
  }
}
