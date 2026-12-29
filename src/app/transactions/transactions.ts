import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CATS, Money, Tx, rupiah, today } from '../money/money';

const empty = () => ({ type: -1, category: 'Food', name: '', amount: null as number | null, date: today() });

@Component({
  selector: 'app-transactions',
  imports: [FormsModule],
  template: `
    <form #f="ngForm" (ngSubmit)="submit()">
      <select name="type" [(ngModel)]="form.type" aria-label="Type"><option [ngValue]="-1">Expense</option><option [ngValue]="1">Income</option></select>
      <select name="category" [(ngModel)]="form.category" aria-label="Category">@for (c of cats; track c) { <option>{{ c }}</option> }</select>
      <input name="name" [(ngModel)]="form.name" placeholder="Description" required>
      <input name="amount" [(ngModel)]="form.amount" type="number" min="1" placeholder="Amount (Rp)" required>
      <input name="date" [(ngModel)]="form.date" type="date" required>
      <button class="main" [disabled]="f.invalid">{{ editing ? 'Save' : 'Add' }}</button>
      @if (editing) { <button type="button" (click)="reset()">Cancel edit</button> }
    </form>
    <div><input [(ngModel)]="search" placeholder="Search" aria-label="Search">
      <div class="scroll"><table><tbody>
        @for (t of list(); track t) {
          <tr><td>{{ t.date }}</td><td>{{ t.name }}</td><td>{{ t.category || 'Other' }}</td>
            <td [class]="t.amount > 0 ? 'in' : 'out'">{{ rupiah(t.amount) }}</td>
            <td><button (click)="edit(t)">Edit</button> <button (click)="remove(t)">Delete</button></td></tr>
        } @empty { <tr><td>No transactions found.</td></tr> }
      </tbody></table></div></div>`
})
export class Transactions {
  money = inject(Money);
  cats = CATS; rupiah = rupiah;
  form = empty();
  editing: Tx | null = null;
  search = '';

  list() {
    const word = this.search.toLowerCase();
    return this.money.inMonth().filter(t => t.name.toLowerCase().includes(word)).sort((a, b) => b.date.localeCompare(a.date));
  }
  submit() {
    const { type, category, name, amount, date } = this.form;
    if (!name.trim() || !amount || amount <= 0 || !date) return;
    const item: Tx = { name: name.trim(), category, amount: type * amount, date };
    const data = this.money.data();
    this.money.month.set(date.slice(0, 7));
    this.money.save(this.editing ? data.map(t => t === this.editing ? item : t) : [...data, item]);
    this.reset();
  }
  edit(t: Tx) {
    this.editing = t;
    this.form = { type: t.amount > 0 ? 1 : -1, category: t.category || 'Other', name: t.name, amount: Math.abs(t.amount), date: t.date };
  }
  remove(t: Tx) {
    if (!confirm(`Delete "${t.name}"?`)) return;
    this.money.save(this.money.data().filter(x => x !== t));
    if (this.editing === t) this.reset();
  }
  reset() { this.editing = null; this.form = empty(); }
}
