import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { apiBaseUrl } from '../../environments/environment';
import { timeout } from 'rxjs';

export interface LearningEvent {
  _id: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  format: 'online' | 'in-person';
  location?: string;
  actionUrl?: string;
  image?: string;
  ended: boolean;
}

export interface HomeFeedback {
  _id: string;
  rating: number;
  comment: string;
  course: { _id: string; title: string };
}

@Injectable({ providedIn: 'root' })
export class CommunityService {
  private readonly http = inject(HttpClient);
  events() { return this.http.get<LearningEvent[]>(apiBaseUrl + '/events').pipe(timeout(8000)); }
  event(id: string) { return this.http.get<LearningEvent>(apiBaseUrl + '/events/' + encodeURIComponent(id)).pipe(timeout(8000)); }
  feedback() { return this.http.get<HomeFeedback[]>(apiBaseUrl + '/home-feedback').pipe(timeout(8000)); }
}
