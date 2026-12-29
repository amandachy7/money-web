import { Component, inject } from '@angular/core';
import { CATS, Money, rupiah } from '../money/money';

@Component({
  selector: 'app-budget',
  template: `
    <div><h2>Monthly budget</h2><p>Set a limit for each category. 0 means no limit.</p>
      @for (c of cats; track c) {
        <div>{{ c }}: {{ rupiah(money.spent(c)) }} used
          @if (over(c)) { <b class="out">(over budget)</b> }
          <input type="number" min="0" [value]="limit(c)" (change)="set(c, $event)" [attr.aria-label]="c + ' limit'">
          <progress [class.over]="over(c)" [max]="limit(c) || 1" [value]="limit(c) ? money.spent(c) : 0"></progress></div>
      }
    </div>`
})
export class Budget {
  money = inject(Money);
  cats = CATS.filter(c => c !== 'Salary'); rupiah = rupiah;
  limit(c: string) { return this.money.budgets()[c] || 0; }
  over(c: string) { return this.limit(c) > 0 && this.money.spent(c) > this.limit(c); }
  set(c: string, e: Event) {
    const value = Math.max(0, +(e.target as HTMLInputElement).value);
    this.money.save(this.money.data(), { ...this.money.budgets(), [c]: value });
  }
}
