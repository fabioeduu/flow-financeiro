import { Component, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-gasto-filter',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="mb-4">
      <label for="gasto-filter" class="block text-sm font-medium text-slate-300 mb-2">
        Filtrar gastos recentes
      </label>
      <input
        id="gasto-filter"
        type="text"
        [(ngModel)]="query"
        class="w-full px-4 py-2 bg-slate-700 border border-slate-600 text-slate-100 rounded focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
        placeholder="Buscar por descrição ou categoria"
        title="Digite para filtrar os gastos"
      />
    </div>
  `,
})
export class GastoFilterComponent {
  query = model<string>('');
}
