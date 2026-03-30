import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import {
  DadosLogin,
  RegisterDTO,
  TokenResponseDTO,
  AuthState,
} from '../models/api.models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly API_URL = 'http://localhost:8080';
  private authState$ = new BehaviorSubject<AuthState>({
    isAuthenticated: false,
    email: null,
    token: null,
  });

  authState = this.authState$.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    this.initializeAuth();
  }

  /**
   * Inicializa o estado de autenticação a partir do localStorage
   */
  private initializeAuth(): void {
    const token = localStorage.getItem('auth_token');
    const email = localStorage.getItem('user_email');

    if (token && email) {
      this.authState$.next({
        isAuthenticated: true,
        email,
        token,
      });
    }
  }

  /**
   * Regista um novo uusuario
   */
  register(data: RegisterDTO): Observable<TokenResponseDTO | null> {
    return this.http
      .post<TokenResponseDTO | null>(`${this.API_URL}/register`, data)
      .pipe(
        tap((response) => {
          if (this.isTokenResponse(response)) {
            this.saveAuthData(response);
          }
        })
      );
  }

  /**
   * Realiza o login
   */
  login(credentials: DadosLogin): Observable<TokenResponseDTO> {
    return this.http
      .post<TokenResponseDTO>(`${this.API_URL}/login`, credentials)
      .pipe(
        tap((response) => {
          this.saveAuthData(response);
        })
      );
  }

  /**
   * Faz logout e limpa o estado de autenticação
   */
  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_email');

    this.authState$.next({
      isAuthenticated: false,
      email: null,
      token: null,
    });

    this.router.navigate(['/login']);
  }

  /**
   * Retorna o email do usuario autenticado
   */
  getUserEmail(): string | null {
    return this.authState$.value.email;
  }

  /**
   * Verifica se o usuarioo está autenticado
   */
  isAuthenticated(): boolean {
    return this.authState$.value.isAuthenticated;
  }

  /**
   * Obtém o token de autenticação
   */
  getToken(): string | null {
    return this.authState$.value.token;
  }

  /**
   * Guarda os dados de autenticação no localStorage e atualiza o estado
   */
  private saveAuthData(response: TokenResponseDTO): void {
    localStorage.setItem('auth_token', response.tokenAcesso);
    localStorage.setItem('user_email', response.email);

    this.authState$.next({
      isAuthenticated: true,
      email: response.email,
      token: response.tokenAcesso,
    });
  }

  private isTokenResponse(
    response: TokenResponseDTO | null
  ): response is TokenResponseDTO {
    return !!response?.tokenAcesso && !!response?.email;
  }
}
