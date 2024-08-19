import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const authToken = localStorage.getItem('authToken'); // Retrieve the token from local storage or wherever it's stored

    // Define the URLs where the token should not be included
    const excludedUrls = [
      '/user/authenticate',
    ];

    // Check if the request URL matches any of the excluded URLs
    const isExcluded = excludedUrls.some(url => req.url.includes(url));

    if (authToken && !isExcluded) {
      // Clone the request and add the authorization header
      const authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${authToken}`
        }
      });

      // Send the newly created request
      return next.handle(authReq);
    }

    // If no token or the request URL is excluded, just send the request as it is
    return next.handle(req);
  }
}
