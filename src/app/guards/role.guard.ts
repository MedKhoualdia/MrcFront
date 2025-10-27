import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const requiredRoles = route.data['roles'] as UserRole[];
    
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/authentication/login']);
      return false;
    }

    if (!requiredRoles || requiredRoles.length === 0) {
      return true; // No specific role required
    }

    if (this.authService.hasAnyRole(requiredRoles)) {
      return true;
    }

    // Redirect based on user role if access denied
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
          this.router.navigate(['/authentication/login']);
      }
    } else {
      this.router.navigate(['/authentication/login']);
    }
    
    return false;
  }
}