import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { UserRole } from '../models';

export interface NavItem {
  displayName: string;
  iconName: string;
  route?: string;
  children?: NavItem[];
  roles?: UserRole[];
}

@Injectable({
  providedIn: 'root'
})
export class NavigationService {

  constructor(private authService: AuthService) {}

  getMenuItems(): NavItem[] {
    const allMenuItems: NavItem[] = [
      {
        displayName: 'Admin',
        iconName: 'shield-check',
        roles: [UserRole.ADMIN],
        children: [
          {
            displayName: 'Dashboard',
            iconName: 'dashboard',
            route: '/admin/dashboard',
            roles: [UserRole.ADMIN]
          },
          {
            displayName: 'Employee Registration',
            iconName: 'user-plus',
            route: '/admin/employee-registration',
            roles: [UserRole.ADMIN]
          },
          {
            displayName: 'Employee Management',
            iconName: 'users-group',
            route: '/admin/employee-management',
            roles: [UserRole.ADMIN]
          },
          {
            displayName: 'Project Management',
            iconName: 'briefcase',
            route: '/admin/project-management',
            roles: [UserRole.ADMIN]
          }
        ]
      },
      {
        displayName: 'HR Management',
        iconName: 'briefcase',
        roles: [UserRole.ADMIN, UserRole.HR_MANAGER],
        children: [
         /*  {
            displayName: 'HR Dashboard',
            iconName: 'chart-bar',
            route: '/hr/dashboard',
            roles: [UserRole.ADMIN, UserRole.HR_MANAGER]
          }, */
          {
            displayName: 'CV Search',
            iconName: 'file-search',
            route: '/hr/cv-search',
            roles: [UserRole.ADMIN, UserRole.HR_MANAGER]
          },
          {
            displayName: 'Recruitment',
            iconName: 'brain',
            route: '/apps/hr-recruitment-dashboard',
            roles: [UserRole.ADMIN, UserRole.HR_MANAGER]
          }
        ]
      },
      {
        displayName: 'Employee Portal',
        iconName: 'user-circle',
        roles: [UserRole.ADMIN, UserRole.EMPLOYEE],
        children: [
         /*  {
            displayName: 'Dashboard',
            iconName: 'layout-dashboard',
            route: '/employee/dashboard',
            roles: [UserRole.ADMIN, UserRole.EMPLOYEE]
          }, */
          {
            displayName: 'Reclamation',
            iconName: 'alert-circle',
            route: '/apps/reclamation',
            roles: [UserRole.ADMIN, UserRole.EMPLOYEE]
          },
          /* {
            displayName: 'Biometric Verification',
            iconName: 'fingerprint',
            route: '/employee/biometric-verification',
            roles: [UserRole.ADMIN, UserRole.EMPLOYEE]
          }, */
          {
            displayName: 'Presence Check',
            iconName: 'clock-check',
            route: '/employee/presence-check',
            roles: [UserRole.ADMIN, UserRole.EMPLOYEE]
          }
        ]
      },
      {
        displayName: 'Legacy Dashboards',
        iconName: 'layout-grid',
        roles: [UserRole.ADMIN],
        children: [
          {
            displayName: 'Dashboard 1',
            iconName: 'aperture',
            route: '/dashboards/dashboard1',
            roles: [UserRole.ADMIN]
          },
          {
            displayName: 'Dashboard 2',
            iconName: 'layout-dashboard',
            route: '/dashboards/dashboard2',
            roles: [UserRole.ADMIN]
          }
        ]
      }
    ];

    return this.filterMenuByRole(allMenuItems);
  }

  private filterMenuByRole(menuItems: NavItem[]): NavItem[] {
    const user = this.authService.getCurrentUser();
    if (!user) return [];

    return menuItems.filter(item => {
      // If no roles specified, show to everyone
      if (!item.roles || item.roles.length === 0) return true;
      
      // Check if user has required role
      const hasAccess = item.roles.includes(user.role as UserRole);
      
      if (hasAccess && item.children) {
        // Filter children recursively
        item.children = this.filterMenuByRole(item.children);
        // Only show parent if it has accessible children
        return item.children.length > 0;
      }
      
      return hasAccess;
    });
  }

  canAccessRoute(route: string): boolean {
    // Use the auth service methods which handle type checking properly
    if (route.startsWith('/admin/')) {
      return this.authService.isAdmin();
    } else if (route.startsWith('/hr/')) {
      return this.authService.canAccessHR();
    } else if (route.startsWith('/employee/')) {
      return this.authService.isAdmin() || this.authService.isEmployee();
    }

    return this.authService.isAuthenticated(); // Require authentication for other routes
  }
}