import { Routes } from '@angular/router';
import { Home } from './home';
import { Captcha } from './captcha';
import { Result } from './result';
import { inject } from '@angular/core';
import { GameState } from './game-state';
import { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';

export const gameCompletedGuard: CanActivateFn = () => {
  const state = inject(GameState);
  const router = inject(Router);
  return state.isGameCompleted() ? true : router.createUrlTree(['/captcha']);
};

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'captcha', component: Captcha },
  { path: 'result', component: Result, canActivate: [gameCompletedGuard] },
];
