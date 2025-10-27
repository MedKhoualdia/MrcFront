import { NavItem } from '../../vertical/sidebar/nav-item/nav-item';

export const navItems: NavItem[] = [
  {
    navCap: 'Home',
  },
  {
    displayName: 'Analytical',
    iconName: 'aperture',
    route: '/dashboards/dashboard1',
  },
  {
    displayName: 'Company',
    iconName: 'building-warehouse',
    route: '/apps/company',
  },
  {
    navCap: 'HR Management',
  },
  {
    displayName: 'HR CV Management',
    iconName: 'folder-search',
    route: '/apps/hr-cv-search',
  },
  {
    displayName: 'AI Recruitment',
    iconName: 'brain',
    route: '/apps/hr-recruitment-dashboard',
  },
  /* {
    displayName: 'Employee Registration',
    iconName: 'user-plus',
    route: '/apps/employee-registration',
  }, */
  /* {
    displayName: 'Biometric Verification',
    iconName: 'fingerprint',
    route: '/apps/biometric-verification',
  }, */
  {
    displayName: 'Presence Check',
    iconName: 'clock-check',
    route: '/apps/presence-check',
  },
  {
    displayName: 'HR Presence Dashboard',
    iconName: 'chart-bar',
    route: '/apps/hr-presence-dashboard',
  },
  {
    navCap: 'Employee',
  },
  {
    displayName: 'Reclamation',
    iconName: 'alert-circle',
    route: '/apps/reclamation',
  },
  {
    navCap: 'Admin',
  },
  {
    displayName: 'Admin Dashboard',
    iconName: 'dashboard',
    route: '/admin/dashboard',
  },
  {
    displayName: 'User Management',
    iconName: 'users-group',
    route: '/admin/employee-management',
  },
  {
    displayName: 'Project Management',
    iconName: 'briefcase',
    route: '/admin/project-management',
  },
  // Removed duplicate 'User Management' entry pointing to /admin/user-management
  {
    displayName: 'HR Subscriptions',
    iconName: 'users',
    route: 'apps/hr',
  },
];
