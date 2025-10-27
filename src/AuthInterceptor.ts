import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  
  constructor(private router: Router) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const authToken = localStorage.getItem('token'); // Fixed: Use 'token' not 'authToken'

    // Define the URLs where the token should not be included
    const excludedUrls = [
      '/user/auth', // Fixed: Updated to match your actual endpoint
      '/user/register',
    ];

    // Check if the request URL matches any of the excluded URLs
    const isExcluded = excludedUrls.some(url => req.url.includes(url));

    let authReq = req;

    if (authToken && !isExcluded) {
      // Clone the request and add the authorization header
      authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${authToken}`
        }
      });
    }

    // Send the request and handle errors
    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle 401 Unauthorized errors (token expired or invalid)
        if (error.status === 401) {
          console.log('Token expired or invalid, logging out...');
          this.handleTokenExpired();
        }
        
        // Handle 403 Forbidden errors
        if (error.status === 403) {
          console.log('Access forbidden');
        }

        return throwError(() => error);
      })
    );
  }

  private handleTokenExpired(): void {
    // Clear stored authentication data
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    
    // Redirect to login page
    this.router.navigate(['/authentication/login']);
  }
}
