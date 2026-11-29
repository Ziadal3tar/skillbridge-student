import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { apiBaseUrl } from '../../environments/environment';

interface Question { _id: string; questionText: string; type: 'multiple' | 'truefalse'; choices: string[] }
interface QuizLabel { _id: string; title: string }
interface Quiz extends QuizLabel { course: string; lesson: string }
interface Attempt { attemptId: string; questions: Question[] }
export interface QuizResult {
  _id: string; quizId: string; courseId?: string; quizTitle: string; courseTitle: string;
  score: number; totalQuestions: number | null; percentage: number | null; passPercent: number | null;
  passed: boolean | null; takenAt?: string;
}

@Injectable({providedIn: 'root'})
export class QuizService {
  private readonly http = inject(HttpClient);
  private readonly url = apiBaseUrl + '/quizzes';
  private readonly results = apiBaseUrl + '/results';
  private readonly privateRead = { transferCache: false } as const;

  lesson(course: string, lesson: string) {
    return this.http.get<QuizLabel[]>(this.url + '/course/' + course + '/lesson/' + lesson, this.privateRead);
  }
  take(id: string) { return this.http.get<Quiz>(this.url + '/' + encodeURIComponent(id) + '/take', this.privateRead); }
  start(id: string) { return this.http.post<Attempt>(this.url + '/' + id + '/attempts', {}); }
  submit(quizId: string, attemptId: string, answers: {questionId: string; answer: string}[]) {
    return this.http.post<QuizResult>(this.results + '/submit', { quizId, attemptId, answers });
  }
  history() { return this.http.get<QuizResult[]>(this.results + '/me', this.privateRead); }
}
