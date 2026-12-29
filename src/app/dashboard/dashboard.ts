import { Component, inject } from '@angular/core';
import { CATS, Money, rupiah, sum } from '../money/money';

@Component({
  selector: 'app-dashboard',
  template: `
    <div>Total balance (all months)<div class="big">{{ rupiah(sum(money.data())) }}</div>
      <span>Income {{ rupiah(total(1)) }}</span> <span class="expense">Expense {{ rupiah(total(-1)) }}</span></div>
    <div><h2>Expenses by category</h2>
      @for (c of cats; track c) {
        @if (money.spent(c)) {
          <div>{{ c }}: {{ rupiah(money.spent(c)) }}<progress [max]="total(-1)" [value]="money.spent(c)"></progress></div>
        }
      }
      @if (!total(-1)) { <p>No expenses this month.</p> }
    </div>`
})
export class Dashboard {
  money = inject(Money);
  cats = CATS; rupiah = rupiah; sum = sum;
  total(sign: number) { return sign * sum(this.money.inMonth().filter(t => t.amount * sign > 0)); }
}
