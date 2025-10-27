import { Routes } from '@angular/router';

import { AppChatComponent } from './chat/chat.component';
import { AppEmailComponent } from './email/email.component';
import { DetailComponent } from './email/detail/detail.component';
import { AppCoursesComponent } from './courses/courses.component';
import { AppCourseDetailComponent } from './courses/course-detail/course-detail.component';
import { AppEmployeeComponent } from './employee/employee.component';
import { AppBlogsComponent } from './blogs/blogs.component';
import { AppBlogDetailsComponent } from './blogs/details/details.component';
import { AppContactComponent } from './contact/contact.component';
import { AppNotesComponent } from './notes/notes.component';
import { AppTodoComponent } from './todo/todo.component';
import { AppPermissionComponent } from './permission/permission.component';
import { AppTaskboardComponent } from './taskboard/taskboard.component';
import { AppFullcalendarComponent } from './fullcalendar/fullcalendar.component';
import { AppTicketlistComponent } from './ticketlist/ticketlist.component';
import { AppInvoiceListComponent } from './invoice/invoice-list/invoice-list.component';
import { AppAddInvoiceComponent } from './invoice/add-invoice/add-invoice.component';
import { AppInvoiceViewComponent } from './invoice/invoice-view/invoice-view.component';
import { AppEditInvoiceComponent } from './invoice/edit-invoice/edit-invoice.component';
import { AppHRComponent } from './hr/hr.component';
import {CompanyComponent} from "./company/company.component";
export const AppsRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'hr-cv-search',
        loadComponent: () => import('./hr-cv-search/hr-cv-search.component').then(m => m.HrCvSearchComponent),
        data: {
          title: 'HR CV Management',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'HR CV Management' },
          ],
        },
      },
      {
        path: 'hr-recruitment-dashboard',
        loadComponent: () => import('./hr-recruitment-dashboard/hr-recruitment-dashboard.component').then(m => m.HrRecruitmentDashboardComponent),
        data: {
          title: 'AI Recruitment Dashboard',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'AI Recruitment' },
          ],
        },
      },
      {
        path: 'biometric-verification',
        loadComponent: () => import('./biometric-verification/biometric-verification.component').then(m => m.BiometricVerificationComponent),
        data: {
          title: 'Biometric Verification',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Biometric Verification' },
          ],
        },
      },
      {
        path: 'presence-check',
        loadComponent: () => import('./presence-check/presence-check.component').then(m => m.PresenceCheckComponent),
        data: {
          title: 'Presence Check',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Presence Check' },
          ],
        },
      },
      {
        path: 'hr-presence-dashboard',
        loadComponent: () => import('./hr-presence-dashboard/hr-presence-dashboard.component').then(m => m.HrPresenceDashboardComponent),
        data: {
          title: 'HR Presence Dashboard',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'HR Presence Dashboard' },
          ],
        },
      },
      {
        path: 'employee-registration',
        loadComponent: () => import('./employee-registration/employee-registration.component').then(m => m.EmployeeRegistrationComponent),
        data: {
          title: 'Employee Registration',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Employee Registration' },
          ],
        },
      },
      {
        path: 'employee-dashboard/:id',
        loadComponent: () => import('./employee-dashboard/employee-dashboard.component').then(m => m.EmployeeDashboardComponent),
        data: {
          title: 'Employee Dashboard',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Employee Dashboard' },
          ],
        },
      },
      {
        path: 'hr',
        component: AppHRComponent,
        data: {
          title: 'HR Management',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'HR Management' },
          ],
        },
      },
      {
        path: 'company',
        component: CompanyComponent,
        data: {
          title: 'Company Details',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Company Details' },
          ],
        },
      },

      {
        path: 'chat',
        component: AppChatComponent,
        data: {
          title: 'Chat',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Chat' },
          ],
        },
      },
      {
        path: 'calendar',
        component: AppFullcalendarComponent,
        data: {
          title: 'Calendar',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Calendar' },
          ],
        },
      },
      {
        path: 'notes',
        component: AppNotesComponent,
        data: {
          title: 'Notes',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Notes' },
          ],
        },
      },
      { path: 'email', redirectTo: 'email/inbox', pathMatch: 'full' },
      {
        path: 'email/:type',
        component: AppEmailComponent,
        data: {
          title: 'Email',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Email' },
          ],
        },
        children: [
          {
            path: ':id',
            component: DetailComponent,
            data: {
              title: 'Email Detail',
              urls: [
                { title: 'Dashboard', url: '/dashboards/dashboard1' },
                { title: 'Email Detail' },
              ],
            },
          },
        ],
      },
      {
        path: 'permission',
        component: AppPermissionComponent,
        data: {
          title: 'Roll Base Access',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Roll Base Access' },
          ],
        },
      },
      {
        path: 'todo',
        component: AppTodoComponent,
        data: {
          title: 'Todo App',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Todo App' },
          ],
        },
      },
      {
        path: 'taskboard',
        component: AppTaskboardComponent,
        data: {
          title: 'Taskboard',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Taskboard' },
          ],
        },
      },
      {
        path: 'tickets',
        component: AppTicketlistComponent,
        data: {
          title: 'Tickets',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Tickets' },
          ],
        },
      },
      {
        path: 'contacts',
        component: AppContactComponent,
        data: {
          title: 'Contacts',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Contacts' },
          ],
        },
      },
      {
        path: 'courses',
        component: AppCoursesComponent,
        data: {
          title: 'Courses',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Courses' },
          ],
        },
      },
      {
        path: 'courses/coursesdetail/:id',
        component: AppCourseDetailComponent,
        data: {
          title: 'Course Detail',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Course Detail' },
          ],
        },
      },
      {
        path: 'blog/post',
        component: AppBlogsComponent,
        data: {
          title: 'Posts',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Posts' },
          ],
        },
      },
      {
        path: 'blog/detail/:id',
        component: AppBlogDetailsComponent,
        data: {
          title: 'Blog Detail',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Blog Detail' },
          ],
        },
      },
      {
        path: 'employee',
        component: AppEmployeeComponent,
        data: {
          title: 'Employee',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Employee' },
          ],
        },
      },
      {
        path: 'reclamation',
        loadComponent: () => import('./reclamation/reclamation.component').then(m => m.ReclamationComponent),
        data: {
          title: 'Reclamation',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Reclamation' },
          ],
        },
      },
      {
        path: 'invoice',
        component: AppInvoiceListComponent,
        data: {
          title: 'Invoice',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Invoice' },
          ],
        },
      },
      {
        path: 'addInvoice',
        component: AppAddInvoiceComponent,
        data: {
          title: 'Add Invoice',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Add Invoice' },
          ],
        },
      },
      {
        path: 'viewInvoice/:id',
        component: AppInvoiceViewComponent,
        data: {
          title: 'View Invoice',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'View Invoice' },
          ],
        },
      },
      {
        path: 'editinvoice/:id',
        component: AppEditInvoiceComponent,
        data: {
          title: 'Edit Invoice',
          urls: [
            { title: 'Dashboard', url: '/dashboards/dashboard1' },
            { title: 'Edit Invoice' },
          ],
        },
      },
    ],
  },
];
