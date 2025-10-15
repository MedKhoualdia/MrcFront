import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MaterialModule } from '../../../material.module';
import { EmployeeService } from '../../../services/employee.service';
import { CvManagementService } from '../../../services/cv-management.service';
import { BiometricService } from '../../../services/biometric.service';
import { PresenceService } from '../../../services/presence.service';
import { Employee, EmployeeCV, BiometricProfile, PresenceStatus, CVStatistics } from '../../../models';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  templateUrl: './employee-dashboard.component.html',
  styleUrls: ['./employee-dashboard.component.scss']
})
export class EmployeeDashboardComponent implements OnInit {
  employeeId: number | null = null;
  employee: Employee | null = null;
  employeeCV: EmployeeCV | null = null;
  biometricProfiles: BiometricProfile[] = [];
  presenceStatus: PresenceStatus | null = null;
  cvStatistics: CVStatistics | null = null;
  isLoading = true;

  constructor(
    private route: ActivatedRoute,
    private employeeService: EmployeeService,
    private cvService: CvManagementService,
    private biometricService: BiometricService,
    private presenceService: PresenceService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.employeeId = +params['id'];
      if (this.employeeId) {
        this.loadEmployeeData();
      }
    });
  }

  loadEmployeeData(): void {
    if (!this.employeeId) return;

    this.isLoading = true;

    // Load employee
    this.employeeService.getEmployeeByIdV2(this.employeeId).subscribe({
      next: (employee) => {
        this.employee = employee;
      },
      error: (error) => console.error('Failed to load employee', error)
    });

    // Load CV
    this.cvService.getEmployeeCV(this.employeeId).subscribe({
      next: (cv) => {
        this.employeeCV = cv;
      },
      error: (error) => console.log('No CV found', error)
    });

    // Load biometric profiles
    this.biometricService.getEmployeeBiometricProfiles(this.employeeId).subscribe({
      next: (profiles) => {
        this.biometricProfiles = profiles;
      },
      error: (error) => console.log('No biometric profiles', error)
    });

    // Load presence status
    this.presenceService.getPresenceStatus(this.employeeId).subscribe({
      next: (status) => {
        this.presenceStatus = status;
      },
      error: (error) => console.log('No presence status', error)
    });

    // Load combined statistics
    this.cvService.getEmployeeStatistics(this.employeeId).subscribe({
      next: (stats) => {
        this.cvStatistics = stats;
        this.isLoading = false;
      },
      error: (error) => {
        console.log('No statistics', error);
        this.isLoading = false;
      }
    });
  }

  extractSkills(text: string | undefined): string[] {
    if (!text) return [];
    const commonSkills = ['Java', 'Python', 'JavaScript', 'TypeScript', 'Angular', 'React', 'Node.js', 'SQL', 'MongoDB', 'AWS', 'Docker'];
    return commonSkills.filter(skill => text.toLowerCase().includes(skill.toLowerCase())).slice(0, 10);
  }
}
