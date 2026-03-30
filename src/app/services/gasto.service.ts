import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import {
  CreateGastoDTO,
  GastoResponseDTO,
  GastoCategoriaDTO,
  GastoMensalDTO,
} from '../models/api.models';

@Injectable({
  providedIn: 'root',
})
export class GastoService {
  private readonly API_URL = `${environment.apiBaseUrl}/gastos`;

  constructor(private http: HttpClient) {}

  /**
   * Obtém a lista de todos os gastos
   */
  getAllGastos(): Observable<GastoResponseDTO[]> {
    return this.http.get<GastoResponseDTO[]>(this.API_URL);
  }

  /**
   * Cria um novo gasto
   */
  createGasto(gasto: CreateGastoDTO): Observable<GastoResponseDTO> {
    return this.http.post<GastoResponseDTO>(this.API_URL, gasto);
  }

  /**
   * Delete um gasto pelo ID
   */
  deleteGasto(gastoId: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${gastoId}`);
  }

  /**
   * Obtém o total de gastos de um mês específico
   */
  getTotalMes(mes: number, ano: number): Observable<number> {
    return this.http.get<number>(
      `${this.API_URL}/total-mes?mes=${mes}&ano=${ano}`
    );
  }

  /**
   * Obtém o relatório de gastos por categoria
   */
  getRelatorioPorCategoria(): Observable<GastoCategoriaDTO[]> {
    return this.http.get<GastoCategoriaDTO[]>(`${this.API_URL}/relatorio`);
  }

  /**
   * Obtém o relatório mensal de gastos
   */
  getRelatorioMensal(): Observable<GastoMensalDTO[]> {
    return this.http.get<GastoMensalDTO[]>(
      `${this.API_URL}/relatorio-mensal`
    );
  }

  /**
   * Obtém a taxa de conversão entre duas moedas para pré-visualização no formulário.
   */
  getTaxaConversao(moedaOrigem: string, moedaDestino: string): Observable<number> {
    const origem = (moedaOrigem || '').toUpperCase();
    const destino = (moedaDestino || '').toUpperCase();

    if (!origem || !destino || origem === destino) {
      return of(1);
    }

    const parMoedas = `${origem}-${destino}`;
    const chaveResposta = `${origem}${destino}`;
    const token = environment.awesomeApiToken?.trim();
    const tokenQuery = token ? `?token=${encodeURIComponent(token)}` : '';
    const url = `https://economia.awesomeapi.com.br/json/last/${parMoedas}${tokenQuery}`;

    return this.http
      .get<Record<string, { bid?: string }>>(url)
      .pipe(
        map((response) => response?.[chaveResposta]?.bid),
        map((taxa) => (typeof taxa === 'string' ? Number.parseFloat(taxa) : Number(taxa))),
        map((taxa) => (Number.isFinite(taxa) ? Number(taxa) : 1))
      );
  }
}
