import {
  Component,
  OnInit,
  ViewChild,
  AfterViewInit,
} from '@angular/core';
import {
  MatTableDataSource,
  MatTable,
  MatTableModule,
} from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatNativeDateModule } from '@angular/material/core';
import { NgScrollbarModule } from 'ngx-scrollbar';
import { MaterialModule } from 'src/app/material.module';
import { AuthService } from 'src/app/services/auth.service';
import { ProjectService } from 'src/app/services/project.service';
import { BackendUser } from 'src/app/models/user.model';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EditUserDialogComponent } from './edit-user-dialog/edit-user-dialog.component';

@Component({
  templateUrl: './employee-management.component.html',
  standalone: true,
  imports: [
    MaterialModule,
    TablerIconsModule,
    MatNativeDateModule,
    NgScrollbarModule,
    CommonModule,
    FormsModule,
  ],
  providers: [DatePipe],
})
export class EmployeeManagementComponent implements OnInit, AfterViewInit {
  @ViewChild(MatTable, { static: true }) table: MatTable<any> = Object.create(null);
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator = Object.create(null);
  
  searchText: any;
  isLoading = true;
  displayedColumns: string[] = [
    'userId',
    'name',
    'email',
    'phone',
    'role',
    'department',
    'salary',
    'status',
    'actions',
  ];
  dataSource = new MatTableDataSource<BackendUser>([]);

  constructor(
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private router: Router,
    public dialog: MatDialog,
    public datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    // Check if user is admin
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/']);
      return;
    }
    
    this.loadUsers();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  loadUsers(): void {
    this.isLoading = true;
    this.authService.getAllUsers().subscribe({
      next: (users) => {
        // Normalize: if backend provides profileImageBase64 but not profileImage,
        // copy it into profileImage so existing templates that use `profileImage`
        // continue to work (getProfileImageUrl handles raw base64 values).
        const normalized = (Array.isArray(users) ? users : []).map(u => {
          if ((!u.profileImage || u.profileImage === '') && u.profileImageBase64) {
            // keep the raw base64 string; getProfileImageUrl will add the data: prefix
            u.profileImage = u.profileImageBase64 as any;
          }
          return u;
        });

        this.dataSource.data = normalized;
        this.isLoading = false;
        console.log('Users loaded:', users);
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.showError('Failed to load users. Please try again.');
        this.isLoading = false;
      }
    });
  }

  applyFilter(filterValue: string): void {
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  navigateToAddEmployee(): void {
    this.router.navigate(['/admin/employee-registration']);
  }

  getProfileImageUrl(profileImage?: string): string {
    if (!profileImage) {
      return 'assets/images/profile/user-1.jpg';
    }
    
    // If it's a base64 string, return as data URL
    if (profileImage.startsWith('/9j/') || profileImage.startsWith('iVBORw0KGgo')) {
      return `data:image/jpeg;base64,${profileImage}`;
    }
    
    // If it's already a complete URL, return as is
    return profileImage;
  }

  getRoleDisplayText(role: string): string {
    switch (role) {
      case 'ADMIN':
        return 'Administrator';
      case 'HR_MANAGER':
        return 'HR Manager';
      case 'EMPLOYEE':
        return 'Employee';
      default:
        return role;
    }
  }

  getRoleColor(role: string): string {
    switch (role) {
      case 'ADMIN':
        return 'warn';
      case 'HR_MANAGER':
        return 'accent';
      case 'EMPLOYEE':
        return 'primary';
      default:
        return '';
    }
  }

  editUser(user: BackendUser): void {
    // Navigate to the edit page instead of opening a dialog
    this.router.navigate(['/admin/employee-registration/edit', user.userId]);
  }

  updateUser(userData: any): void {
    this.isLoading = true;
    
    // Create FormData for the update request
    const formData = new FormData();
    formData.append('firstName', userData.firstName);
    formData.append('lastName', userData.lastName);
    formData.append('email', userData.email);
    formData.append('phoneNumber', userData.phoneNumber.toString());
    formData.append('role', userData.role);
    formData.append('department', userData.department || '');
    formData.append('position', userData.position || '');
    formData.append('salary', userData.salary.toString());
    formData.append('enabled', userData.enabled.toString());
    formData.append('employeeNumber', userData.employeeNumber || '');
    
    // Add profile image if provided
    if (userData.profileImage) {
      formData.append('profileImage', userData.profileImage);
    }

    // For simplicity, we'll use the updateUser method with JSON payload
    // If your backend expects FormData, we can modify this
    const updatePayload = {
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      phoneNumber: userData.phoneNumber,
      role: userData.role,
      department: userData.department || '',
      position: userData.position || '',
      salary: userData.salary,
      enabled: userData.enabled,
      employeeNumber: userData.employeeNumber || ''
    };

    this.authService.updateUser(userData.userId, updatePayload).subscribe({
      next: (response) => {
        this.showSuccess('Employee updated successfully!');
        this.loadUsers(); // Refresh the table
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error updating user:', error);
        this.showError('Failed to update employee. Please try again.');
        this.isLoading = false;
      }
    });
  }

  toggleUserStatus(user: BackendUser): void {
    const newStatus = !user.enabled;
    const statusText = newStatus ? 'activate' : 'deactivate';
    
    const updatePayload = {
      ...user,
      enabled: newStatus
    };

    this.authService.updateUser(user.userId, { enabled: newStatus }).subscribe({
      next: (response) => {
        this.showSuccess(`Employee ${user.firstName} ${user.lastName} has been ${statusText}d successfully.`);
        this.loadUsers(); // Refresh the table
      },
      error: (error) => {
        console.error('Error updating user status:', error);
        this.showError(`Failed to ${statusText} employee. Please try again.`);
      }
    });
  }

  deleteUser(user: BackendUser): void {
    const confirmDelete = confirm(`Are you sure you want to delete employee ${user.firstName} ${user.lastName}? This action cannot be undone.`);
    
    if (confirmDelete) {
      this.authService.deleteUser(user.userId).subscribe({
        next: (response) => {
          this.showSuccess(`Employee ${user.firstName} ${user.lastName} has been deleted successfully.`);
          this.loadUsers(); // Refresh the table
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          this.showError('Failed to delete employee. Please try again.');
        }
      });
    }
  }

  editEmployee(user: BackendUser): void {
    // Navigate to the edit page using the existing admin-employee-registration component
    this.router.navigate(['/admin/employee-registration/edit', user.userId]);
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 7000,
      panelClass: ['error-snackbar']
    });
  }

  private showInfo(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['info-snackbar']
    });
  }
}