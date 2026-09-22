import { Routes } from '@angular/router';
import { Home } from './home';
import { Captcha } from './captcha';
import { Result } from './result';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'catpcha', component: Captcha },
  { path: 'result', component: Result },
];
