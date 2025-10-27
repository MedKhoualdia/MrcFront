import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserRole } from '../../models';

@Component({
  selector: 'app-role-redirect',
  standalone: true,
  template: `
    <div class="redirect-container">
      <div class="spinner-container">
        <div class="spinner"></div>
        <p>Redirecting...</p>
      </div>
    </div>
  `,
  styles: [`
    .redirect-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background-color: #f5f5f5;
    }
    
    .spinner-container {
      text-align: center;
    }
    
    .spinner {
      border: 4px solid #f3f3f3;
      border-top: 4px solid #1976d2;
      border-radius: 50%;
      width: 50px;
      height: 50px;
      animation: spin 1s linear infinite;
      margin: 0 auto 16px;
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    p {
      color: #666;
      font-size: 16px;
      margin: 0;
    }
  `]
})
export class RoleRedirectComponent implements OnInit {
  
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.redirectBasedOnRole();
  }

  private redirectBasedOnRole(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/authentication/login']);
      return;
    }

    const user = this.authService.getCurrentUser();
    if (!user) {
      this.router.navigate(['/authentication/login']);
      return;
    }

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
        // Fallback to original dashboard if role is unknown
        this.router.navigate(['/dashboards/dashboard1']);
    }
  }
}