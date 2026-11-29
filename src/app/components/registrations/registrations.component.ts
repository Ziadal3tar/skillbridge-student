import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { apiBaseUrl } from '../../../environments/environment';
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { InputRegisterComponent } from '../../repeats/input-register/input-register.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-registrations',
  standalone: true,
  imports: [FormsModule, CommonModule, InputRegisterComponent, RouterLink],
  templateUrl: './registrations.component.html',
  styleUrl: './registrations.component.scss'
})
export class RegistrationsComponent {
  readonly session = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly signup = this.route.snapshot.routeConfig?.path === 'signup';
  name = '';
  recovery = false;
  recoveryKey = '';
  recovering = false;
  requestEmailKey() {
    this.http.post<{message:string}>(apiBaseUrl + '/auth/request-recovery',{email:this.email}).subscribe({
      next: result => this.error = result.message, error: err => this.error = err.error?.message || 'Unable to deliver email.'
    });
  }
  private readonly http = inject(HttpClient);
  resetPassword() {
    if (this.recovering) return;
    this.recovering = true;
    this.http.post(apiBaseUrl + '/auth/recover', { email: this.email, password: this.password, recoveryKey: this.recoveryKey })
      .pipe(finalize(() => this.recovering = false)).subscribe({
        next: () => { this.recovery = false; this.recoveryKey = ''; this.password = ''; this.error = ''; this.session.notice.set('Password updated. Sign in again.'); },
        error: err => this.error = err.error?.message || 'Unable to reset password.'
      });
  }
  email = '';
  password = '';
  error = '';
  loading = false;

  submit(event: Event) {
    event.preventDefault();
    if (this.loading) return;
    this.error = '';
    this.session.notice.set('');
    this.loading = true;
    const request = this.signup
      ? this.session.register(this.name, this.email, this.password)
      : this.session.login(this.email, this.password);
    request.pipe(finalize(() => this.loading = false)).subscribe({
      next: () => {
        if (this.signup) this.session.notice.set('Account created. Sign in to continue.');
        const requested = this.route.snapshot.queryParamMap.get('returnTo');
        const returnTo = requested && /^\/(courses|learn|quizzes)\/[a-f\d]{24}$/i.test(requested) ? requested : null;
        if (this.signup) void this.router.navigate(['/register'], { queryParams: { returnTo } });
        else void this.router.navigateByUrl(returnTo || '/dashboard');
      },
      error: err => {
        this.error = err.status === 0 ? 'Unable to reach SkillBridge. Try again shortly.'
          : err.error?.message || 'Unable to complete your request. Please try again.';
      }
    });
  }
}
