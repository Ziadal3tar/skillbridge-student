import { AuthService } from '../../../services/auth.service';
import { Component } from '@angular/core';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent {
  constructor(readonly auth: AuthService) {}
  busy = false;
  status = '';
  error = '';
  async upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file || this.busy) return;
    this.busy = true;
    this.status = this.error = '';
    try {
      await firstValueFrom(this.auth.uploadProfileImage(file));
      this.status = 'Profile image updated.';
      input.value = '';
    } catch (err) {
      this.error = (err as { error?: { message?: string } }).error?.message || 'Unable to upload the image.';
    } finally { this.busy = false; }
  }
}
