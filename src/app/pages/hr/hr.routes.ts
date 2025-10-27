import { Routes } from '@angular/router';
import { RoleGuard } from '../../guards/role.guard';
import { UserRole } from '../../models';

export const HRRoutes: Routes = [
  {
    path: 'dashboard',
    loadComponent: () =>
      import('../apps/hr-recruitment-dashboard/hr-recruitment-dashboard.component').then(
        (c) => c.HrRecruitmentDashboardComponent
      ),
    canActivate: [RoleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.HR_MANAGER] }
  },
  {
    path: 'cv-search',
    loadComponent: () =>
      import('../apps/hr-cv-search/hr-cv-search.component').then(
        (c) => c.HrCvSearchComponent
      ),
    canActivate: [RoleGuard],
    data: { roles: [UserRole.ADMIN, UserRole.HR_MANAGER] }
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];