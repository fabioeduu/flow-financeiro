import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { DadosLogin } from '../../models/api.models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;
  isRegistering = false;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  /**
   * Inicializa o formulário de login
   */
  private initializeForm(): void {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  /**
   * Processa o envio do formulário de login
   */
  onSubmitLogin(): void {
    if (this.loginForm.invalid) {
      this.errorMessage = 'Por favor, preencha todos os campos corretamente.';
      this.successMessage = null;
      return;
    }

    this.loading = true;
    this.errorMessage = null;
    this.successMessage = null;

    const credentials: DadosLogin = {
      email: this.loginForm.value.email,
      senha: this.loginForm.value.password,
    };

    this.authService.login(credentials).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.successMessage = null;
        this.errorMessage = this.extractApiError(error, 'Erro ao fazer login. Tente novamente.');
      },
    });
  }

  /**
   * Processa o envio do formulário de registo
   */
  onSubmitRegister(): void {
    if (this.loginForm.invalid) {
      this.errorMessage = 'Por favor, preencha todos os campos corretamente.';
      this.successMessage = null;
      return;
    }

    this.loading = true;
    this.errorMessage = null;
    this.successMessage = null;

    const registerData = {
      email: this.loginForm.value.email,
      senha: this.loginForm.value.password,
    };

    this.authService.register(registerData).subscribe({
      next: () => {
        this.loading = false;


        
        // Se a API não retornar token no /register, direciona para login.
        if (this.authService.isAuthenticated()) {
          this.router.navigate(['/dashboard']);
          return;
        }

        this.isRegistering = false;
        this.loginForm.get('password')?.reset('');
        this.successMessage = 'Conta criada com sucesso. Faça login para continuar.';
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.successMessage = null;
        this.errorMessage = this.extractApiError(error, 'Erro ao registar. Tente novamente.');
      },
    });
  }

  /**
   * Alterna entre modo de login e registo
   */
  toggleAuthMode(): void {
    this.isRegistering = !this.isRegistering;
    this.errorMessage = null;
    this.successMessage = null;
    this.loginForm.reset();
  }

  /**
   * Obtém o erro do campo email
   */
  getEmailError(): string {
    const emailControl = this.loginForm.get('email');
    if (emailControl?.hasError('required')) {
      return 'O email é obrigatório.';
    }
    if (emailControl?.hasError('email')) {
      return 'Formato de email inválido.';
    }
    return '';
  }

  /**
   * Obtém o erro do campo password
   */
  getPasswordError(): string {
    const passwordControl = this.loginForm.get('password');
    if (passwordControl?.hasError('required')) {
      return 'A senha é obrigatória.';
    }
    if (passwordControl?.hasError('minlength')) {
      return 'A senha deve ter no mínimo 6 caracteres.';
    }
    return '';
  }

  private extractApiError(error: HttpErrorResponse, fallback: string): string {
    if (typeof error.error === 'string' && error.error.trim().length > 0) {
      return error.error;
    }

    if (Array.isArray(error.error?.errors) && error.error.errors.length > 0) {
      return error.error.errors.join(' | ');
    }

    if (error.error?.message) {
      return error.error.message;
    }

    if (error.error?.detail) {
      return error.error.detail;
    }

    if (error.error?.error) {
      return error.error.error;
    }

    if (error.error?.title) {
      return error.error.title;
    }

    if (error.status === 0) {
      return 'Não foi possível conectar à API em http://localhost:8080.';
    }

    if (error.status === 400) {
      return 'Dados inválidos para registo. Verifique email e senha.';
    }

    if (error.status === 401 || error.status === 403) {
      return 'A API recusou o pedido de registo. Verifique CORS e permissões do endpoint /register.';
    }

    if (error.status === 409) {
      return 'Este email já está cadastrado.';
    }

    if (error.status >= 500) {
      return 'Erro interno da API ao registar. Verifique logs do Spring Boot.';
    }

    return `${fallback} (HTTP ${error.status}${error.statusText ? ` - ${error.statusText}` : ''})`;
  }
}
