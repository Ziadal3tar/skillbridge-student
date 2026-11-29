import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const returnTo = state.url.split('?')[0];
  const login = router.createUrlTree(['/register'], { queryParams: { returnTo: /^\/(learn|quizzes)\//.test(returnTo) ? returnTo : null } });
  // A browser tab owns its token. SSR renders only the public shell for private pages.
  if (!auth.browser) return false;
  if (!auth.token()) return login;
  return auth.currentUser().pipe(
    map(() => true),
    catchError(() => {
      if (!auth.notice()) auth.notice.set('Unable to verify your session. Please sign in again.');
      return of(login);
    })
  );
};
