import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../material.module';
import { AuthService } from '../../../services/auth.service';
import { User, UserRole, BackendUser } from '../../../models';
import { MatTableDataSource } from '@angular/material/table';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit {
  displayedColumns: string[] = ['username', 'email', 'firstName', 'lastName', 'role', 'enabled', 'actions'];
  dataSource = new MatTableDataSource<BackendUser>([]);
  isLoading = false;
  userRoles = Object.values(UserRole);

  constructor(
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/']);
      return;
    }
    
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.authService.getAllUsers().subscribe({
      next: (users) => {
        this.dataSource.data = users;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.showError('Failed to load users');
        this.isLoading = false;
      }
    });
  }

  updateUserRole(user: User, newRole: UserRole): void {
    if (!user.id) return;
    
    this.authService.updateUserRole(user.id, newRole).subscribe({
      next: () => {
        this.showSuccess(`User role updated to ${newRole}`);
        this.loadUsers();
      },
      error: (error) => {
        console.error('Error updating role:', error);
        this.showError('Failed to update user role');
      }
    });
  }

  deactivateUser(user: User): void {
    if (!user.id) return;
    
    if (confirm(`Are you sure you want to deactivate ${user.email}?`)) {
      this.authService.deactivateUser(user.id).subscribe({
        next: () => {
          this.showSuccess('User deactivated successfully');
          this.loadUsers();
        },
        error: (error) => {
          console.error('Error deactivating user:', error);
          this.showError('Failed to deactivate user');
        }
      });
    }
  }

  getRoleColor(role: UserRole): string {
    switch (role) {
      case UserRole.ADMIN:
        return 'warn';
      case UserRole.HR_MANAGER:
        return 'accent';
      case UserRole.EMPLOYEE:
        return 'primary';
      default:
        return '';
    }
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar']
    });
  }
}