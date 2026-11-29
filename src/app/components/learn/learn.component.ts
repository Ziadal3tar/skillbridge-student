import { LessonQuizzesComponent } from './lesson-quizzes.component';
import { AsyncPipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BehaviorSubject, catchError, combineLatest, firstValueFrom, map, of, shareReplay, startWith, switchMap } from 'rxjs';
import { LearningService, OutlineLesson, learningError } from '../../services/learning.service';

@Component({
  standalone: true, imports: [AsyncPipe, RouterLink, LessonQuizzesComponent], templateUrl: './learn.component.html',
  styleUrl: './learn.component.scss'
})
export class LearnComponent {
  private readonly change = inject(ChangeDetectorRef);
  private readonly api = inject(LearningService);
  private readonly route = inject(ActivatedRoute);
  private readonly reloadCourse = new BehaviorSubject<void>(undefined);
  private readonly reloadMaterial = new BehaviorSubject<void>(undefined);
  readonly outline = this.route.paramMap.pipe(switchMap(params => this.reloadCourse.pipe(
    switchMap(() => this.api.outline(params.get('id') || '').pipe(
      map(data => ({ data, error: '' })),
      catchError(err => of({ data: null, error: learningError(err, 'Unable to load this course.') }))
    )), startWith({ data: null, error: '' })
  )), shareReplay({bufferSize: 1, refCount: true}));
  readonly selection = combineLatest([this.outline, this.route.queryParamMap]).pipe(map(([state, query]) => {
    const lessons = state.data?.lessons || [];
    const selected: OutlineLesson | undefined = lessons.find(item => item._id === query.get('lesson')) || lessons.find(item => !item.completed) || lessons.at(0);
    const index = lessons.findIndex(item => item._id === selected?._id);
    return { ...state, selected, previous: lessons[index-1], next: lessons[index+1] };
  }));
  readonly lesson = combineLatest([this.selection, this.reloadMaterial]).pipe(switchMap(([state]) => {
    if (!state.data || !state.selected) return of({ data: null, error: '' });
    return this.api.lesson(state.data.course._id, state.selected._id).pipe(
      map(data => { this.api.remember(state.data!.course._id, data._id, data.title); return { data, error: '' }; }),
      catchError(err => of({ data: null, error: learningError(err, 'Unable to load this lesson.') })),
      startWith({ data: null, error: '' })
    );
  }));
  outlineOpen = false;
  copyMessage = '';
  async copy(text: string) {
    try { await navigator.clipboard.writeText(text); this.copyMessage = 'Copied'; }
    catch { this.copyMessage = 'Select and copy the SQL below.'; }
    this.change.markForCheck();
  }
  busy = false;
  saveError = '';
  videoError = false;

  reload() { this.reloadCourse.next(); }
  retryMaterial() { this.videoError = false; this.reloadMaterial.next(); }

  async complete(courseId: string, lessonId: string) {
    if (this.busy) return;
    this.busy = true;
    this.saveError = '';
    try {
      await firstValueFrom(this.api.complete(courseId, lessonId));
      this.videoError = false;
      this.reload();
    } catch (err) {
      this.saveError = learningError(err, 'Unable to save your progress.');
    } finally {
      this.busy = false;
      this.change.markForCheck();
    }
  }
}
