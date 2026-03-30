import { Component, OnInit, OnDestroy, signal, } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, } from '@angular/forms';

import { AuthService } from '../../services/auth.service';
import { GastoService } from '../../services/gasto.service';

import { CreateGastoDTO, GastoResponseDTO, GastoCategoriaDTO, GastoMensalDTO, } from '../../models/api.models';

import { GastoFilterComponent } from '../gasto-filter/gasto-filter.component';
import { GastoTableComponent } from '../gasto-table/gasto-table.component';

import { Subject, of } from 'rxjs';
import { catchError, debounceTime, switchMap, takeUntil, } from 'rxjs/operators';

import { formatCurrency, parseCurrencyInput, roundCurrency, } from '../../utils/currency.utils';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    GastoFilterComponent,
    GastoTableComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit, OnDestroy {
  readonly baseCurrency = environment.baseCurrency;

  userEmail: string | null = null;

  gastos = signal<GastoResponseDTO[]>([]);
  categoriaResumo: GastoCategoriaDTO[] = [];
  gastosMensais: GastoMensalDTO[] = [];

  totalMesAtual = 0;

  gastoForm!: FormGroup;

  loading = false;
  showAddGastoForm = false;

  errorMessage: string | null = null;
  successMessage: string | null = null;

  conversaoPreview: string | null = null;
  conversaoErro: string | null = null;
  carregandoConversao = false;

  filtroGastos = '';

  moedas = Array.from(
    new Set([this.baseCurrency, 'EUR', 'USD', 'GBP', 'JPY'])
  );

  categorias = [
    'Alimentação',
    'Transporte',
    'Saúde',
    'Educação',
    'Lazer',
    'Essenciais',
    'Outros',
  ];

  private destroy$ = new Subject<void>();
  private currentDate = new Date();

  constructor(
    private authService: AuthService,
    private gastoService: GastoService,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.userEmail = this.authService.getUserEmail();
    this.initializeForm();
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Inicializa o formulário
   */
  private initializeForm(): void {
    this.gastoForm = this.formBuilder.group({
      descricao: ['', [Validators.required, Validators.minLength(3)]],
      valor: ['', [Validators.required, Validators.min(0.01)]],
      moeda: [this.baseCurrency, Validators.required],
      categoria: ['Outros', Validators.required],
      data: [
        new Date().toISOString().split('T')[0],
        Validators.required,
      ],
    });

    this.setupConversaoPreview();
  }

  private setupConversaoPreview(): void {
    this.gastoForm.valueChanges
      .pipe(
        debounceTime(250),
        takeUntil(this.destroy$),
        switchMap((formValue) => {
          const moeda = String(
            formValue.moeda ?? this.baseCurrency
          ).toUpperCase();

          const valor = parseCurrencyInput(formValue.valor);

          this.conversaoPreview = null;
          this.conversaoErro = null;

          if (
            !Number.isFinite(valor) ||
            valor <= 0 ||
            moeda === this.baseCurrency
          ) {
            this.carregandoConversao = false;
            return of(null);
          }

          this.carregandoConversao = true;

          return this.gastoService
            .getTaxaConversao(moeda, this.baseCurrency)
            .pipe(
              catchError(() => {
                this.conversaoErro =
                  'Não foi possível obter cotação agora.';
                return of(null);
              }),
              switchMap((taxa) => {
                if (!taxa || !Number.isFinite(taxa)) {
                  return of(null);
                }

                const convertido = roundCurrency(
                  valor * taxa,
                  this.baseCurrency
                );

                this.conversaoPreview = `${formatCurrency(
                  valor,
                  moeda
                )} ≈ ${formatCurrency(
                  convertido,
                  this.baseCurrency
                )}`;

                return of(taxa);
              })
            );
        })
      )
      .subscribe(() => {
        this.carregandoConversao = false;
      });
  }

  /**
   * Carrega dados do dashboard
   */
  private loadDashboardData(): void {
    this.loading = true;

    this.gastoService
      .getAllGastos()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (gastos) => {
          this.gastos.set(
            gastos.sort(
              (a, b) =>
                new Date(b.data).getTime() -
                new Date(a.data).getTime()
            )
          );
          this.calculateMonthlyTotal();
        },
        error: (error) => {
          this.errorMessage =
            'Erro ao carregar gastos. Tente novamente.';
          console.error(error);
        },
      });

    this.gastoService
      .getRelatorioPorCategoria()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (categorias) => {
          this.categoriaResumo = categorias;
        },
        error: (error) => {
          console.error(
            'Erro ao carregar relatório por categoria:',
            error
          );
        },
      });

    this.gastoService
      .getRelatorioMensal()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (mensais) => {
          this.gastosMensais = mensais;
          this.loading = false;
        },
        error: (error) => {
          console.error(
            'Erro ao carregar relatório mensal:',
            error
          );
          this.loading = false;
        },
      });
  }

  /**
   * Total do mês atual
   */
  private calculateMonthlyTotal(): void {
    const mes = this.currentDate.getMonth() + 1;
    const ano = this.currentDate.getFullYear();

    this.gastoService
      .getTotalMes(mes, ano)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (total) => {
          this.totalMesAtual = total;
        },
        error: (error) => {
          console.error(
            'Erro ao calcular total do mês:',
            error
          );
        },
      });
  }

  /**
   * Adicionar gasto
   */
  onAddGasto(): void {
    if (this.gastoForm.invalid) {
      this.errorMessage =
        'Por favor, preencha corretamente todos os campos.';
      return;
    }

    this.loading = true;
    this.errorMessage = null;
    this.successMessage = null;

    const moeda = this.gastoForm.value.moeda;
    const valorInformado = parseCurrencyInput(
      this.gastoForm.value.valor
    );

    if (
      !Number.isFinite(valorInformado) ||
      valorInformado <= 0
    ) {
      this.loading = false;
      this.errorMessage =
        'Valor inválido para a moeda selecionada.';
      return;
    }

    const novoGasto: CreateGastoDTO = {
      descricao: this.gastoForm.value.descricao,
      valor: roundCurrency(valorInformado, moeda),
      moeda,
      data: this.gastoForm.value.data,
      categoria: this.gastoForm.value.categoria,
    };

    this.gastoService
      .createGasto(novoGasto)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loading = false;
          this.successMessage =
            'Gasto adicionado com sucesso!';

          this.gastoForm.reset({
            moeda: this.baseCurrency,
            categoria: 'Outros',
            data: new Date().toISOString().split('T')[0],
          });

          this.conversaoPreview = null;
          this.conversaoErro = null;
          this.showAddGastoForm = false;

          this.loadDashboardData();

          setTimeout(() => (this.successMessage = null), 3000);
        },
        error: (error) => {
          this.loading = false;
          this.errorMessage =
            'Erro ao adicionar gasto. Tente novamente.';
          console.error(error);
        },
      });
  }

  /**
   * Deletar gasto
   */
  deleteGasto(gastoId?: number): void {
    if (!gastoId) return;

    if (!confirm('Tem certeza que deseja deletar este gasto?')) {
      return;
    }

    this.gastoService
      .deleteGasto(gastoId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.successMessage =
            'Gasto removido com sucesso!';
          this.loadDashboardData();

          setTimeout(() => (this.successMessage = null), 3000);
        },
        error: (error) => {
          this.errorMessage =
            'Erro ao deletar gasto. Tente novamente.';
          console.error(error);
        },
      });
  }

  logout(): void {
    if (confirm('Deseja realmente sair?')) {
      this.authService.logout();
    }
  }

  toggleAddGastoForm(): void {
    this.showAddGastoForm = !this.showAddGastoForm;

    if (!this.showAddGastoForm) {
      this.gastoForm.reset({
        moeda: this.baseCurrency,
        categoria: 'Outros',
        data: new Date().toISOString().split('T')[0],
      });

      this.conversaoPreview = null;
      this.conversaoErro = null;
      this.carregandoConversao = false;
    }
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
    const colors: Record<string, string> = {
      Alimentação: 'bg-red-100 text-red-800',
      Transporte: 'bg-blue-100 text-blue-800',
      Saúde: 'bg-green-100 text-green-800',
      Educação: 'bg-purple-100 text-purple-800',
      Lazer: 'bg-pink-100 text-pink-800',
      Utilities: 'bg-yellow-100 text-yellow-800',
      Outros: 'bg-gray-100 text-gray-800',
    };

    return colors[categoria] || 'bg-gray-100 text-gray-800';
  }

  getGastosRecentes(): GastoResponseDTO[] {
    return this.gastos().slice(0, 5);
  }

  getGastosFiltrados(): GastoResponseDTO[] {
    const termo = this.filtroGastos.trim().toLowerCase();
    const recentes = this.getGastosRecentes();

    if (!termo) return recentes;

    return recentes.filter((gasto) => {
      const descricao = gasto.descricao.toLowerCase();
      const categoria = gasto.categoria.toLowerCase();

      return (
        descricao.includes(termo) ||
        categoria.includes(termo)
      );
    });
  }

  getCategoriaPercentual(total: number): number {
    if (this.categoriaResumo.length === 0) return 0;

    const maiorTotal = Math.max(
      ...this.categoriaResumo.map((item) => item.total),
      1
    );

    const percentual = (total / maiorTotal) * 100;

    return Math.min(Math.max(percentual, 0), 100);
  }
}