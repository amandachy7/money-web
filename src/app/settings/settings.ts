import { Component, inject } from '@angular/core';
import { Money, today } from '../money/money';

@Component({
  selector: 'app-settings',
  template: `
    <div class="row">
      <button (click)="csv()">Export to Excel (CSV)</button>
      <button (click)="backup()">Backup</button>
      <label>Restore backup <input type="file" accept=".json" (change)="restore($event)"></label>
    </div>`
})
export class Settings {
  money = inject(Money);
  csv() {
    const cell = (s: string) => '"' + s.replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
    const rows = this.money.data().map(t => [t.date, cell(t.name), cell(t.category || 'Other'), t.amount].join(','));
    this.download('money.csv', ['\uFEFFDate,Description,Category,Amount', ...rows].join('\n'), 'text/csv');
  }
  backup() {
    this.download(`money-backup-${today()}.json`, JSON.stringify({ data: this.money.data(), budgets: this.money.budgets() }), 'application/json');
  }
  async restore(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try { this.money.restore(await file.text()); }
    catch { alert('This is not a valid backup file.'); }
    input.value = '';
  }
  private download(name: string, content: string, type: string) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([content], { type }));
    link.download = name;
    link.click();
  }
}
