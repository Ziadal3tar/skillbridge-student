import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

// Keep existing hash bookmarks usable after switching to SSR-compatible paths.
if (location.hash.startsWith('#/') && !location.hash.startsWith('#//')) {
  const target = new URL(location.hash.slice(1), location.origin);
  if (target.origin === location.origin) history.replaceState(null, '', target.pathname + target.search);
}

bootstrapApplication(AppComponent, appConfig).catch(err => console.error(err));
