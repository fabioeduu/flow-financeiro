# flow financeiro - Dashboard de Gestão de Gastos Financeiros

Dashboard moderno e responsivo em Angular com Tailwind para gestão de gastos financeiros, Consome uma API RESTful em Java Spring Boot.

## Funcionalidades

- ✅ **Autenticação JWT**: Login e registo com Bearer Tokens
- ✅ **Dashboard Intuitivo**: Resumo de gastos, categorias e tendências
- ✅ **Gestão de Gastos**: Adicionar, listar e eliminar gastos
- ✅ **Relatórios**: Análise por categoria e histórico mensal
- ✅ **Design Responsivo**: Totalmente otimizado para mobile e desktop
- ✅ **Standalone Components**: Arquitetura moderna sem NgModules
- ✅ **Control Flow Moderno**: Uso de @if, @for em vez de *ngIf, *ngFor

## Pré-requisitos

- **Node.js**: v18.x ou superior
- **npm**: v9.x ou superior
- **Angular CLI**: v17.x
- **Java/Spring Boot API**: Rodando em http://localhost:8080

## Instalação e Setup

### 1. Clonar o repositório
```bash
git clone <seu-repositorio>
cd angular-api-java
```

### 2. Instalar dependências
```bash
npm install
```

### 3. Configurar a API
Certifique-se de que a API Java/Spring Boot está rodando em `http://localhost:8080`.

Se precisar alterar a URL da API, edite:
- `src/environments/environment.ts` (desenvolvimento)
- `src/environments/environment.prod.ts` (produção)

### 4. Iniciar o servidor de desenvolvimento
```bash
npm start
# ou
ng serve --open
```

A aplicação estará disponível em `http://localhost:4200`

## Estrutura do Projeto

```
src/
├── app/
│   ├── components/
│   │   ├── login/              # Componente de Login
│   │   │   ├── login.component.ts
│   │   │   ├── login.component.html
│   │   │   └── login.component.css
│   │   └── dashboard/          # Componente do Dashboard
│   │       ├── dashboard.component.ts
│   │       ├── dashboard.component.html
│   │       └── dashboard.component.css
│   ├── core/
│   │   ├── auth/
│   │   │   └── auth.interceptor.ts    # Interceptor de JWT
│   │   └── guards/
│   │       └── auth.guard.ts          # Guard de rotas autenticadas
│   ├── models/
│   │   └── api.models.ts              # Interfaces da API
│   ├── services/
│   │   ├── auth.service.ts            # Serviço de autenticação
│   │   └── gasto.service.ts           # Serviço de gastos
│   ├── app.component.ts               # Componente raiz
│   ├── app.component.html
│   ├── app.component.css
│   ├── app.config.ts                  # Configuração da aplicação
│   └── app.routes.ts                  # Definição de rotas
├── environments/
│   ├── environment.ts                 # Configuração de desenvolvimento
│   └── environment.prod.ts            # Configuração de produção
├── index.html                         # HTML entrada
├── main.ts                            # Ponto de entrada
└── styles.css                         # Estilos globais
```

##  Autenticação

### Fluxo de Login
1. Utilizador insere email e senha no formulário
2. `AuthService` faz POST para `/login`
3. API retorna `TokenResponseDTO` com `tokenAcesso`
4. Token é guardado no `localStorage`
5. `AuthInterceptor` injeta o token em todos os pedidos HTTP

### Token no localStorage
- **Chave**: `auth_token`
- **Email do Utilizador**: `user_email`

### Proteção de Rotas
O `authGuard` protege a rota `/dashboard` e redireciona para `/login` se não autenticado.

##  Endpoints da API

### Autenticação
```
POST   /register          - Registar novo utilizador
POST   /login             - Fazer login
```

### Gastos
```
GET    /gastos            - Listar todos os gastos
POST   /gastos            - Criar novo gasto
DELETE /gastos/{gastoId}  - Eliminar gasto
GET    /gastos/total-mes?mes={mes}&ano={ano}  - Total do mês
GET    /gastos/relatorio  - Relatório por categoria
GET    /gastos/relatorio-mensal  - Relatório mensal
```

## Tailwind CSS Customização

### Cores Base
- **Slate**: Fundo e elementos neutros
- **Indigo**: Primária (ação)
- **Emerald**: Sucesso/valores positivos

### Arquivos de Configuração
- `tailwind.config.js` - Configuração do Tailwind
- `src/styles.css` - Estilos globais e componentes customizados

## Build e Deploy

### Build para Produção
```bash
npm run build:prod
```

Os ficheiros compilados estarão em `dist/angular-api-java/`

### Deploy (Exemplo: Vercel, Netlify)
```bash
# Vercel
vercel deploy

# Netlify
netlify deploy --prod --dir=dist/angular-api-java
```

## Troubleshooting

### Erro: "Cannot GET /dashboard"
- Certifique-se de que está na rota correta
- Verifique se o token existe em `localStorage`

### Erro: "API Request Failed"
- Verifique se o servidor Java/Spring Boot está rodando em `http://localhost:8080`
- Verifique os headers CORS na API
- Use o DevTools (F12) para inspecionar os pedidos

### Erro: "Unauthorized"
- Verifique se o token é válido
- Considere fazer logout e login novamente
- Verifique a expiração do token na API

## Docker

### Dockerfile
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build:prod

FROM node:18-alpine
WORKDIR /app
RUN npm install -g http-server
COPY --from=build /app/dist/angular-api-java /app

EXPOSE 4200
CMD ["http-server", "-p", "4200", "-c-1"]
```

### Build da imagem
```bash
docker build -t findash:latest .
docker run -p 4200:4200 findash:latest
```

## Suporte

- **GitHub Issues**: Para reportar bugs
- **Documentação**: [Angular Docs](https://angular.io/docs)
- **Tailwind CSS**: [Tailwind Docs](https://tailwindcss.com/docs)

## Autor

Fabio H S Eduardo RM-560416
Gabriel Wu Castro RM-560210
Renato Kenji Sugaki RM-559810

Desenvolvido para projeto diamente.
