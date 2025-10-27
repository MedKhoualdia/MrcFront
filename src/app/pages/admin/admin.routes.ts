import { Routes } from '@angular/router';
import { RoleGuard } from '../../guards/role.guard';
import { UserRole } from '../../models';

export const AdminRoutes: Routes = [
  {
    path: 'employee-registration',
    loadComponent: () =>
      import('./admin-employee-registration/admin-employee-registration.component').then(
        (c) => c.AdminEmployeeRegistrationComponent
      ),
    canActivate: [RoleGuard],
    data: { roles: [UserRole.ADMIN] }
  },
  {
    path: 'employee-registration/edit/:id',
    loadComponent: () =>
      import('./admin-employee-registration/admin-employee-registration.component').then(
        (c) => c.AdminEmployeeRegistrationComponent
      ),
    canActivate: [RoleGuard],
    data: { roles: [UserRole.ADMIN] }
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./admin-dashboard/admin-dashboard.component').then(
        (c) => c.AdminDashboardComponent
      ),
    canActivate: [RoleGuard],
    data: { 
      roles: [UserRole.ADMIN],
      title: 'Admin Dashboard',
      urls: [
        { title: 'Dashboard', url: '/dashboards/dashboard1' },
        { title: 'Admin Dashboard' },
      ],
    }
  },
  {
    path: 'user-management',
    loadComponent: () =>
      import('./user-management/user-management.component').then(
        (c) => c.UserManagementComponent
      ),
    canActivate: [RoleGuard],
    data: { 
      roles: [UserRole.ADMIN],
      title: 'User Management',
      urls: [
        { title: 'Dashboard', url: '/dashboards/dashboard1' },
        { title: 'User Management' },
      ],
    }
  },
  {
    path: 'employee-management',
    loadComponent: () =>
      import('./employee-management/employee-management.component').then(
        (c) => c.EmployeeManagementComponent
      ),
    canActivate: [RoleGuard],
    data: { 
      roles: [UserRole.ADMIN],
      title: 'Employee Management',
      urls: [
        { title: 'Dashboard', url: '/dashboards/dashboard1' },
        { title: 'Employee Management' },
      ],
    }
  },
  {
    path: 'project-management',
    loadComponent: () =>
      import('./project-management/project-management.component').then(
        (c) => c.ProjectManagementComponent
      ),
    canActivate: [RoleGuard],
    data: { 
      roles: [UserRole.ADMIN],
      title: 'Project Management',
      urls: [
        { title: 'Dashboard', url: '/dashboards/dashboard1' },
        { title: 'Project Management' },
      ],
    }
  }
];