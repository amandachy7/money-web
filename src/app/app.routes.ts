import { Routes } from '@angular/router';
import { Dashboard } from './dashboard/dashboard';
import { Transactions } from './transactions/transactions';
import { Budget } from './budget/budget';
import { Settings } from './settings/settings';

export const routes: Routes = [
  { path: 'dashboard', component: Dashboard },
  { path: 'transactions', component: Transactions },
  { path: 'budget', component: Budget },
  { path: 'settings', component: Settings },
  { path: '**', redirectTo: 'dashboard' }
];
