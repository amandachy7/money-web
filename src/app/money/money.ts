import { Injectable, signal } from '@angular/core';

export interface Tx {
  name: string;
  amount: number;
  date: string;
  category?: string;
}
type Budgets = Record<string, number>;
export const CATS = ['Food', 'Transport', 'Bills', 'Shopping', 'Salary', 'Other'];
export const rupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);
export const today = () => new Date().toLocaleDateString('en-CA');
export const sum = (list: Tx[]) => list.reduce((s, t) => s + t.amount, 0);
const valid = (t: any) =>
  !!t && typeof t.name === 'string' && Number.isFinite(t.amount) && typeof t.date === 'string';

@Injectable({ providedIn: 'root' })
export class Money {
  data = signal<Tx[]>([]);
  budgets = signal<Budgets>({});
  month = signal(today().slice(0, 7));
  private canSave = true;

  constructor() {
    if (typeof window === 'undefined') return; // skip on the server
    try {
      const data = JSON.parse(localStorage.getItem('money-manager-data') || '[]');
      const budgets = JSON.parse(localStorage.getItem('money-manager-budgets') || '{}');
      if (!Array.isArray(data) || !data.every(valid) || !budgets) throw new Error();
      this.data.set(data);
      this.budgets.set(budgets);
    } catch {
      this.canSave = false; // keep unreadable data untouched
      alert('Saved data could not be read. Changes will not be saved.');
    }
  }

  inMonth() {
    return this.data().filter((t) => t.date.startsWith(this.month()));
  }
  spent(category: string) {
    return -sum(this.inMonth().filter((t) => t.amount < 0 && (t.category || 'Other') === category));
  }
  save(data = this.data(), budgets = this.budgets()) {
    this.data.set([...data]);
    this.budgets.set({ ...budgets });
    if (!this.canSave) return;
    try {
      localStorage.setItem('money-manager-data', JSON.stringify(data));
      localStorage.setItem('money-manager-budgets', JSON.stringify(budgets));
    } catch {
      alert('Could not save. Download a backup now.');
    }
  }
  restore(text: string) {
    const saved = JSON.parse(text);
    const list = Array.isArray(saved) ? saved : saved.data;
    if (!Array.isArray(list) || !list.every(valid)) throw new Error();
    if (!confirm('Replace the current data with this backup?')) return;
    this.canSave = true;
    this.save(list, saved.budgets || {});
  }
}
