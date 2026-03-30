import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GastoResponseDTO } from '../../models/api.models';
import { formatCurrency } from '../../utils/currency.utils';

@Component({
  selector: 'app-gasto-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (gastos().length > 0) {
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b border-slate-700">
              <th class="text-left text-slate-400 text-sm font-semibold p-3">Descrição</th>
              <th class="text-left text-slate-400 text-sm font-semibold p-3">Categoria</th>
              <th class="text-left text-slate-400 text-sm font-semibold p-3">Valor</th>
              <th class="text-left text-slate-400 text-sm font-semibold p-3">Data</th>
              <th class="text-left text-slate-400 text-sm font-semibold p-3">Ação</th>
            </tr>
          </thead>
          <tbody>
            @for (gasto of gastos(); track gasto.id) {
              <tr class="border-b border-slate-700 hover:bg-slate-700 transition">
                <td class="p-3 text-slate-300 text-sm">{{ gasto.descricao }}</td>
                <td class="p-3">
                  <span [ngClass]="getCategoryColor(gasto.categoria)" class="px-2 py-1 rounded text-xs font-semibold">
                    {{ gasto.categoria }}
                  </span>
                </td>
                <td class="p-3 text-slate-300 text-sm font-semibold">
                  <div>{{ formatMoeda(getValorPrincipal(gasto), gasto.moeda) }}</div>
                  @if (getValorSecundario(gasto) !== null) {
                    <div class="text-xs text-slate-400">Base: {{ formatMoeda(getValorSecundario(gasto)!, baseCurrency()) }}</div>
                  }
                </td>
                <td class="p-3 text-slate-300 text-sm">{{ formatData(gasto.data) }}</td>
                <td class="p-3">
                  <button
                    (click)="onDelete(gasto.id)"
                    class="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-semibold transition"
                  >
                    Apagar
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <div class="text-center py-8">
        <p class="text-slate-400">Nenhum gasto encontrado para o filtro aplicado.</p>
      </div>
    }
  `,
})
export class GastoTableComponent {
  baseCurrency = input<string>('BRL');
  gastos = input<GastoResponseDTO[]>([]);
  deleteClicked = output<number>();

  getValorPrincipal(gasto: GastoResponseDTO): number {
    if (gasto.moeda === this.baseCurrency()) {
      return gasto.valor;
    }

    // Para moedas diferentes da base, prioriza o valor original informado.
    return Number.isFinite(gasto.valorConvertido) ? gasto.valorConvertido : gasto.valor;
  }

  getValorSecundario(gasto: GastoResponseDTO): number | null {
    if (gasto.moeda === this.baseCurrency()) {
      return null;
    }

    // Exibe valor convertido para a moeda base como apoio visual.
    return Number.isFinite(gasto.valor) ? gasto.valor : null;
  }

  onDelete(gastoId: number | undefined): void {
    if (!gastoId) {
      return;
    }

    this.deleteClicked.emit(gastoId);
  }

  formatMoeda(valor: number, moeda: string): string {
    return formatCurrency(valor, moeda);
  }

  formatData(data: string): string {
    return new Date(data).toLocaleDateString('pt-PT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  getCategoryColor(categoria: string): string {
    const colors: { [key: string]: string } = {
      Alimentação: 'bg-red-100 text-red-800',
      Transporte: 'bg-blue-100 text-blue-800',
      Saúde: 'bg-green-100 text-green-800',
      Educação: 'bg-purple-100 text-purple-800',
      Lazer: 'bg-pink-100 text-pink-800',
      Utilities: 'bg-yellow-100 text-yellow-800',
      Outros: 'bg-gray-100 text-gray-800',
      Utilidades: 'bg-yellow-100 text-yellow-800',
    };

    return colors[categoria] || 'bg-gray-100 text-gray-800';
  }
}
