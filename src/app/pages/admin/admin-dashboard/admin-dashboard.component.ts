import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../material.module';
import { AuthService } from '../../../services/auth.service';
import { User, UserRole, BackendUser } from '../../../models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  currentUser: User | null = null;
  stats = {
    totalUsers: 0,
    activeEmployees: 0,
    hrUsers: 0,
    adminUsers: 0
  };

  quickActions = [
    {
      title: 'Register Employee',
      description: 'Add new employees to the system',
      icon: 'person_add',
      route: '/admin/employee-registration',
      color: 'primary'
    },
    {
      title: 'Employee Management',
      description: 'View and manage all employees',
      icon: 'people',
      route: '/admin/employee-management',
      color: 'accent'
    },
    // 'User Management' quick action removed — Employee Management UI is used instead.
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/']);
      return;
    }

    this.loadStats();
  }

  loadStats(): void {
    // Load stats from backend users
    this.authService.getAllUsers().subscribe({
      next: (users: BackendUser[]) => {
        this.stats.totalUsers = users.length;
        this.stats.activeEmployees = users.filter(u => u.role === 'EMPLOYEE' && u.enabled).length;
        this.stats.hrUsers = users.filter(u => u.role === 'HR_MANAGER').length;
        this.stats.adminUsers = users.filter(u => u.role === 'ADMIN').length;
      },
      error: (error) => {
        console.error('Error loading stats:', error);
        // Set default values if loading fails
        this.stats = {
          totalUsers: 0,
          activeEmployees: 0,
          hrUsers: 0,
          adminUsers: 1 // At least the current admin user
        };
      }
    });
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  getCurrentDate(): Date {
    return new Date();
  }
}