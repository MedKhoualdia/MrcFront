import { Routes } from '@angular/router';
import { RoleGuard } from '../../guards/role.guard';
import { UserRole } from '../../models';

export const EmployeeRoutes: Routes = [
  {
    path: 'dashboard',
    loadComponent: () =>
      import('../apps/employee-dashboard/employee-dashboard.component').then(
        (c) => c.EmployeeDashboardComponent
      ),
    canActivate: [RoleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] }
  },
  {
    path: 'biometric-verification',
    loadComponent: () =>
      import('../apps/biometric-verification/biometric-verification.component').then(
        (c) => c.BiometricVerificationComponent
      ),
    canActivate: [RoleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] }
  },
  {
    path: 'presence-check',
    loadComponent: () =>
      import('../apps/presence-check/presence-check.component').then(
        (c) => c.PresenceCheckComponent
      ),
    canActivate: [RoleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.EMPLOYEE] }
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];