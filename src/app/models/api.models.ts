export interface RegisterDTO {
  email: string;
  senha: string;
}

export interface DadosLogin {
  email: string;
  senha: string;
}

export interface TokenResponseDTO {
  tokenAcesso: string;
  email: string;
}

export interface GastoResponseDTO {
  id?: number;
  descricao: string;
  valor: number;
  moeda: string;
  valorConvertido: number;
  data: string;
  categoria: string;
}

export interface CreateGastoDTO {
  descricao: string;
  valor: number;
  moeda: string;
  data: string;
  categoria: string;
}

export interface GastoCategoriaDTO {
  categoria: string;
  total: number;
}

export interface GastoMensalDTO {
  mesAno: string;
  total: number;
}

export interface AuthState {
  isAuthenticated: boolean;
  email: string | null;
  token: string | null;
}
