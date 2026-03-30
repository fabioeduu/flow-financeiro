import {
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { Observable } from 'rxjs';


export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  // Endpoints públicos não devem receber Authorization.
  if (req.url.endsWith('/login') || req.url.endsWith('/register')) {
    return next(req);
  }

  const token = localStorage.getItem('auth_token');

  // Evita enviar tokens inválidos gravados previamente.
  if (!token || token === 'undefined' || token === 'null') {
    return next(req);
  }

  req = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
    },
  });

  return next(req);
};
