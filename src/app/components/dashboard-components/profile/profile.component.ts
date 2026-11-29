import { HttpClient } from '@angular/common/http';
import { apiBaseUrl } from '../../../../environments/environment';
import { AuthService } from '../../../services/auth.service';
import { Component, inject } from '@angular/core';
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
  verifyMailbox(password: string, code: string) {
    this.http.post<{message:string}>(apiBaseUrl + '/auth/verify-mailbox',{password,code}).subscribe({
      next: result => this.keyMessage = result.message, error: err => this.keyMessage = err.error?.message || 'Unable to verify mailbox.'
    });
  }
  private readonly http = inject(HttpClient);
  keyMessage = '';
  keyBusy = false;
  createKey(input: HTMLInputElement) {
    if (!input.value || this.keyBusy) return;
    this.keyBusy = true;
    this.http.post<{key:string}>(apiBaseUrl + '/auth/recovery-key', {password:input.value}).subscribe({
      next: result => { this.keyMessage = result.key; this.keyBusy = false; input.value = ''; },
      error: err => { this.keyMessage = err.error?.message || 'Unable to create key'; this.keyBusy = false; }
    });
  }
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
