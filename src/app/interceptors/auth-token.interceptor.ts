import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { UserRole } from '../models';

@Injectable()
export class AuthTokenInterceptor implements HttpInterceptor {
  
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Get the auth token
    const token = this.authService.getToken();
    
    // Clone the request and add the authorization header if token exists
    let authReq = req;
    if (token) {
      authReq = req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`)
      });
    }

    // Handle the request and catch errors
    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // Unauthorized - redirect to login
          this.authService.logout();
        } else if (error.status === 403) {
          // Forbidden - redirect based on role
          const user = this.authService.getCurrentUser();
          if (user) {
            switch (user.role) {
              case UserRole.ADMIN:
                this.router.navigate(['/admin/dashboard']);
                break;
              case UserRole.HR_MANAGER:
                this.router.navigate(['/hr/dashboard']);
                break;
              case UserRole.EMPLOYEE:
                this.router.navigate(['/employee/dashboard']);
                break;
              default:
                this.router.navigate(['/']);
            }
          }
        }
        
        return throwError(() => error);
      })
    );
  }
}