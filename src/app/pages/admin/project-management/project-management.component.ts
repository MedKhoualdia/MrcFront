import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MaterialModule } from '../../../material.module';
import { ClientService } from '../../../services/client.service';
import { ProjectService } from '../../../services/project.service';
import { EmployeeService } from '../../../services/employee.service';
import { MatDialog } from '@angular/material/dialog';
import { ProjectEditDialogComponent } from './project-edit-dialog.component';
import { 
  Client, 
  Project, 
  ProjectEmployee, 
  ProjectStatus, 
  ClientCreateRequest, 
  ProjectCreateRequest 
} from '../../../models/project.model';

@Component({
  selector: 'app-project-management',
  standalone: true,
  imports: [CommonModule, MaterialModule, ReactiveFormsModule, ProjectEditDialogComponent],
  templateUrl: './project-management.component.html',
  styleUrls: ['./project-management.component.scss']
})
export class ProjectManagementComponent implements OnInit {
  // Tab management
  selectedTabIndex = 0;

  // Forms
  clientForm!: FormGroup;
  projectForm!: FormGroup;

  // Data arrays
  clients: Client[] = [];
  projects: Project[] = [];
  employees: ProjectEmployee[] = [];
  availableEmployees: ProjectEmployee[] = [];

  // Loading states
  isLoadingClients = false;
  isLoadingProjects = false;
  isLoadingEmployees = false;

  // Selected items for assignment
  selectedProject: Project | null = null;
  selectedEmployeesForAssignment: ProjectEmployee[] = [];

  // Project status options
  projectStatusOptions: string[] = [
    ProjectStatus.PLANNED,
    ProjectStatus.ONGOING,
    ProjectStatus.COMPLETED,
    ProjectStatus.CANCELLED
  ];

  constructor(
    private fb: FormBuilder,
    private clientService: ClientService,
    private projectService: ProjectService,
    private employeeService: EmployeeService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.initializeForms();
  }

  ngOnInit(): void {
    this.loadData();
  }

  initializeForms(): void {
    this.clientForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s()]+$/)]]
    });

    this.projectForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      // use Date objects for datepickers
      startDate: [null, Validators.required],
      endDate: [null, Validators.required],
      clientId: ['', Validators.required],
      status: [ProjectStatus.PLANNED, Validators.required]
    });
  }

  loadData(): void {
    this.loadClients();
    this.loadProjects();
    this.loadEmployees();
  }

  // Client Management
  loadClients(): void {
    this.isLoadingClients = true;
    this.clientService.getClients().subscribe({
      next: (clients) => {
        this.clients = Array.isArray(clients) ? clients : [];
        this.isLoadingClients = false;
      },
      error: (error) => {
        console.error('Error loading clients:', error);
        this.clients = [];
        this.snackBar.open('Error loading clients', 'Close', { duration: 3000 });
        this.isLoadingClients = false;
      }
    });
  }

  createClient(): void {
    if (this.clientForm.valid) {
      const clientData: ClientCreateRequest = this.clientForm.value;
      
      this.clientService.createClient(clientData).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Client created successfully!', 'Close', { duration: 3000 });
            this.clientForm.reset();
            this.loadClients();
          }
        },
        error: (error) => {
          console.error('Error creating client:', error);
          this.snackBar.open('Error creating client', 'Close', { duration: 3000 });
        }
      });
    } else {
      this.markFormGroupTouched(this.clientForm);
    }
  }

  // Project Management
  loadProjects(): void {
    this.isLoadingProjects = true;
    this.projectService.getProjects().subscribe({
      next: (projects) => {
        this.projects = Array.isArray(projects) ? projects : [];
        this.isLoadingProjects = false;
      },
      error: (error) => {
        console.error('Error loading projects:', error);
        this.projects = [];
        this.snackBar.open('Error loading projects', 'Close', { duration: 3000 });
        this.isLoadingProjects = false;
      }
    });
  }

  createProject(): void {
    if (this.projectForm.valid) {
      const values = this.projectForm.value;
      const toApiDate = (d: any) => {
        if (!d) return '';
        if (d instanceof Date) return d.getFullYear().toString().padStart(4,'0') + '-' + (d.getMonth()+1).toString().padStart(2,'0') + '-' + d.getDate().toString().padStart(2,'0');
        return String(d);
      };

      const projectData: ProjectCreateRequest = {
        name: values.name,
        description: values.description,
        startDate: toApiDate(values.startDate),
        endDate: toApiDate(values.endDate),
        clientId: Number(values.clientId),
        status: values.status
      };
      
      this.projectService.createProject(projectData).subscribe({
        next: (response) => {
          if (response.success || response.id) {
            this.snackBar.open('Project created successfully!', 'Close', { duration: 3000 });
            this.projectForm.reset();
            this.loadProjects();
          }
        },
        error: (error) => {
          console.error('Error creating project:', error);
          this.snackBar.open('Error creating project', 'Close', { duration: 3000 });
        }
      });
    } else {
      this.markFormGroupTouched(this.projectForm);
    }
  }

  updateProject(project: Project): void {
    const projectData: ProjectCreateRequest = {
      name: project.name,
      description: project.description,
      startDate: project.startDate,
      endDate: project.endDate,
      clientId: project.clientId || 0,
      status: project.status
    };
    
    this.projectService.updateProject(project.id!, projectData).subscribe({
      next: (response) => {
        if (response.success || response.id) {
          this.snackBar.open('Project updated successfully!', 'Close', { duration: 3000 });
          this.loadProjects();
        }
      },
      error: (error) => {
        console.error('Error updating project:', error);
        this.snackBar.open('Error updating project', 'Close', { duration: 3000 });
      }
    });
  }

  updateProjectStatus(project: Project, newStatus: ProjectStatus): void {
    if (project.status !== newStatus) {
      const updatedProject = { ...project, status: newStatus };
      this.updateProject(updatedProject);
    }
  }

  // Employee Management
  loadEmployees(): void {
    this.isLoadingEmployees = true;
    this.projectService.getAvailableEmployees().subscribe({
      next: (employees) => {
        this.availableEmployees = Array.isArray(employees) ? employees : [];
        this.employees = Array.isArray(employees) ? employees : [];
        this.isLoadingEmployees = false;
      },
      error: (error) => {
        console.error('Error loading employees:', error);
        this.availableEmployees = [];
        this.employees = [];
        this.snackBar.open('Error loading employees', 'Close', { duration: 3000 });
        this.isLoadingEmployees = false;
      }
    });
  }

  selectProjectForAssignment(project: Project): void {
    // Set the selected project and switch to the Employee Assignment tab
    this.selectedProject = project;
    this.selectedEmployeesForAssignment = [];
    // Employee Assignment tab is the third tab (index 2)
    this.selectedTabIndex = 2;
    // Ensure employees are loaded when user opens the assignment UI
    if (!this.employees || this.employees.length === 0) {
      this.loadEmployees();
    }
  }

  toggleEmployeeSelection(employee: ProjectEmployee): void {
    const index = this.selectedEmployeesForAssignment.findIndex(e => e.userId === employee.userId);
    if (index > -1) {
      this.selectedEmployeesForAssignment.splice(index, 1);
    } else {
      this.selectedEmployeesForAssignment.push(employee);
    }
  }

  isEmployeeSelected(employee: ProjectEmployee): boolean {
    return this.selectedEmployeesForAssignment.some(e => e.userId === employee.userId);
  }

  isEmployeeAssignedToProject(employee: ProjectEmployee, project: Project): boolean {
    return project.assignedEmployees?.some(e => e.userId === employee.userId) || false;
  }

  assignEmployeesToProject(): void {
    if (!this.selectedProject || this.selectedEmployeesForAssignment.length === 0) {
      this.snackBar.open('Please select a project and at least one employee', 'Close', { duration: 3000 });
      return;
    }

    const assignments = this.selectedEmployeesForAssignment.map(employee => 
      this.projectService.assignEmployeeToProject(this.selectedProject!.id!, employee.userId)
    );

    // Execute assignments sequentially
    this.executeAssignments(assignments, 0);
  }

  openEditDialog(project: Project): void {
    const ref = this.dialog.open(ProjectEditDialogComponent, {
      width: '640px',
      data: { project, clients: this.clients }
    });

    ref.afterClosed().subscribe((result) => {
      if (result) {
        this.loadProjects();
      }
    });
  }

  private executeAssignments(assignments: any[], index: number): void {
    if (index >= assignments.length) {
      this.snackBar.open('All employees assigned successfully!', 'Close', { duration: 3000 });
      this.loadProjects();
      this.selectedEmployeesForAssignment = [];
      return;
    }

    assignments[index].subscribe({
      next: (response: any) => {
        if (response.success) {
          this.executeAssignments(assignments, index + 1);
        } else {
          this.snackBar.open('Error assigning employee', 'Close', { duration: 3000 });
        }
      },
      error: (error: any) => {
        console.error('Error assigning employee:', error);
        this.snackBar.open('Error assigning employee', 'Close', { duration: 3000 });
      }
    });
  }

  removeEmployeeFromProject(project: Project, employee: ProjectEmployee): void {
    this.projectService.removeEmployeeFromProject(project.id!, employee.userId).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Employee removed from project successfully!', 'Close', { duration: 3000 });
          this.loadProjects();
        }
      },
      error: (error) => {
        console.error('Error removing employee:', error);
        this.snackBar.open('Error removing employee from project', 'Close', { duration: 3000 });
      }
    });
  }

  // Helper methods
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  getErrorMessage(form: FormGroup, fieldName: string): string {
    const field = form.get(fieldName);
    if (field?.hasError('required')) {
      return `${fieldName} is required`;
    }
    if (field?.hasError('email')) {
      return 'Please enter a valid email';
    }
    if (field?.hasError('minlength')) {
      return `${fieldName} must be at least ${field.errors?.['minlength']?.requiredLength} characters`;
    }
    if (field?.hasError('pattern')) {
      return `Please enter a valid ${fieldName}`;
    }
    return '';
  }

  onTabChange(index: number): void {
    this.selectedTabIndex = index;
  }

  getStatusColor(status: ProjectStatus): string {
    switch (status) {
      case ProjectStatus.PLANNED:
        return 'primary';
      case ProjectStatus.ONGOING:
        return 'accent';
      case ProjectStatus.COMPLETED:
        return 'success';
      case ProjectStatus.CANCELLED:
        return 'error';
      default:
        return 'primary';
    }
  }
}