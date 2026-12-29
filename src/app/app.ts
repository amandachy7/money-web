import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Money } from './money/money';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <h1>Money Manager</h1>
    <nav>
      @for (p of pages; track p) { <a [routerLink]="p" routerLinkActive="on">{{ p }}</a> }
    </nav>
    <label>Month <input type="month" [value]="money.month()" (change)="setMonth($event)"></label>
    <router-outlet />`
})
export class App {
  money = inject(Money);
  pages = ['dashboard', 'transactions', 'budget', 'settings'];
  setMonth(e: Event) { this.money.month.set((e.target as HTMLInputElement).value); }
}
