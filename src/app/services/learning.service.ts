import { AuthService } from './auth.service';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { apiBaseUrl } from '../../environments/environment';

interface LearningCourse { _id: string; title: string; status: string; category: string; image?: string }
export interface Progress { completedLessons: number; totalLessons: number; percent: number }
export interface OutlineLesson { _id: string; title: string; summary?: string; position: number; completed: boolean }
interface Outline { course: LearningCourse; lessons: OutlineLesson[]; progress: Progress }
export interface LessonContent { _id: string; title: string; content?: string; material: { kind: 'video' | 'file'; url: string } | null; materialUnavailable?: boolean }
interface Enrollment { _id: string; course: LearningCourse | null; available: boolean; enrolledAt: string; progress: Progress }
interface Review { _id: string; rating: number; comment?: string; createdAt: string }
interface MyReview extends Review { course: { _id: string; title: string; status: string } | null }
interface PublicReview extends Review { student: { name: string } | null }
export interface Rating { averageRating: number; totalReviews: number }

export function learningError(err: unknown, fallback: string): string {
  return (err as {error?: {message?: string}})?.error?.message || fallback;
}

@Injectable({ providedIn: 'root' })
export class LearningService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  lastVisit(course: string): {lesson:string; title:string; time:number} | null {
    try {
      const account = this.auth.user()?.id;
      if (!account) return null;
      return JSON.parse(localStorage.getItem('skillbridge.visit.' + account + '.' + course) || 'null');
    } catch { return null; }
  }
  remember(course:string, lesson:string, title:string) {
    try {
      const account = this.auth.user()?.id;
      if (account) localStorage.setItem('skillbridge.visit.' + account + '.' + course,
        JSON.stringify({lesson,title,time:Date.now()}));
    } catch { /* Storage may be unavailable in private browsing. */ }
  }
  private readonly enrollments = apiBaseUrl + '/enrollments';
  private readonly reviews = apiBaseUrl + '/reviews';
  private readonly privateRead = { transferCache: false } as const;

  enrollment(course: string) {
    return this.http.get<{ enrolled: boolean }>(this.enrollments + '/' + course + '/status', this.privateRead);
  }
  enroll(courseId: string) { return this.http.post(this.enrollments + '/enroll', { courseId }); }
  myCourses() { return this.http.get<Enrollment[]>(this.enrollments + '/me', this.privateRead); }
  outline(course: string) { return this.http.get<Outline>(this.enrollments + '/' + course + '/learn', this.privateRead); }
  lesson(course: string, lesson: string) {
    return this.http.get<LessonContent>(this.enrollments + '/' + course + '/lessons/' + lesson, this.privateRead);
  }
  complete(courseId: string, lessonId: string) {
    return this.http.post<{ completed: boolean }>(apiBaseUrl + '/progress/complete', { courseId, lessonId });
  }
  myReviews() { return this.http.get<MyReview[]>(this.reviews + '/me', this.privateRead); }
  publicReviews(course: string) { return this.http.get<PublicReview[]>(this.reviews + '/' + course); }
  review(courseId: string, rating: number, comment: string) {
    return this.http.post<Rating>(this.reviews + '/addReview', { courseId, rating, comment });
  }
}
