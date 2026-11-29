import { InjectionToken } from '@angular/core';

export const SET_RENDER_STATUS = new InjectionToken<(status: number) => void>('SSR response status');
