import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { QuizService, QuizResult } from '../../services/quiz.service';
import { learningError } from '../../services/learning.service';

@Component({
  standalone: true, imports: [FormsModule, RouterLink], templateUrl: './take-quiz.component.html',
  styles: ['.quiz { max-width: 55rem; margin-inline: auto; } fieldset { min-width: 0; overflow-wrap: anywhere; }']
})
export class TakeQuizComponent {
  private readonly change = inject(ChangeDetectorRef);
  private readonly api = inject(QuizService);
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') || '';
  quiz?: Awaited<ReturnType<typeof this.loadQuiz>>;
  attempt?: Awaited<ReturnType<typeof this.startQuiz>>;
  result?: QuizResult;
  selections: Record<string, string> = {};
  error = '';
  busy = false;

  private loadQuiz() { return firstValueFrom(this.api.take(this.id)); }
  private startQuiz() { return firstValueFrom(this.api.start(this.id)); }
  ngOnInit() { this.load(); }
  load() { return this.run(async () => { this.quiz = await this.loadQuiz(); }); }
  start() {
    return this.run(async () => {
      this.attempt = await this.startQuiz();
      this.result = undefined;
      this.selections = {};
    });
  }
  submit() {
    const attempt = this.attempt;
    if (!attempt) return;
    const answers = attempt.questions.flatMap(question => this.selections[question._id] === undefined ? [] :
      [{ questionId: question._id, answer: this.selections[question._id] }]);
    return this.run(async () => {
      this.result = await firstValueFrom(this.api.submit(this.id, attempt.attemptId, answers));
      this.attempt = undefined;
    });
  }
  private async run(action: () => Promise<void>) {
    if (this.busy) return;
    this.error = '';
    this.busy = true;
    try { await action(); }
    catch (err) { this.error = learningError(err, 'Unable to load or save the quiz. Please try again.'); }
    finally {
      this.busy = false;
      this.change.markForCheck();
    }
  }
}
