import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../material.module';
import { PresenceService } from '../../../services/presence.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { PresenceLogDetail } from '../../../models/presence.model';

@Component({
  selector: 'app-hr-presence-dashboard',
  standalone: true,
  imports: [CommonModule, MaterialModule, ReactiveFormsModule],
  templateUrl: './hr-presence-dashboard.component.html',
  styleUrls: ['./hr-presence-dashboard.component.scss']
})
export class HrPresenceDashboardComponent implements OnInit {
  filterForm!: FormGroup;
  
  dataSource = new MatTableDataSource<PresenceLogDetail>([]);
  displayedColumns: string[] = [
    'timestamp',
    'employeeId',
    'employeeName',
    'department',
    'logType',
    'confidence',
    'location',
    'deviceId'
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  isLoading = false;
  
  // Statistics
  totalLogs = 0;
  totalCheckIns = 0;
  totalCheckOuts = 0;
  uniqueEmployees = 0;
  
  // Department Summary
  departmentStats: any = {};
  departmentChartData: any[] = [];

  // Employee Details View
  selectedEmployee: any = null;
  showEmployeeDetails = false;

  constructor(
    private fb: FormBuilder,
    private presenceService: PresenceService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadPresenceLogs();
    this.loadDepartmentSummary();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  initializeForm(): void {
    this.filterForm = this.fb.group({
      period: ['today'],
      employeeId: [''],
      department: [''],
      startDate: [''],
      endDate: ['']
    });
  }

  loadPresenceLogs(): void {
    this.isLoading = true;
    const filters = this.filterForm.value;

    console.log('=== LOADING PRESENCE LOGS ===');
    console.log('Filters:', filters);

    this.presenceService.getAllPresenceLogs(
      filters.employeeId || undefined,
      filters.department || undefined,
      filters.startDate || undefined,
      filters.endDate || undefined,
      filters.period
    ).subscribe({
      next: (response) => {
        console.log('=== PRESENCE LOGS RESPONSE ===');
        console.log('Total Logs:', response.totalLogs);
        console.log('Total Check-ins:', response.totalCheckIns);
        console.log('Total Check-outs:', response.totalCheckOuts);
        console.log('Unique Employees:', response.uniqueEmployees);
        console.log('================================');

        this.dataSource.data = response.logs;
        this.totalLogs = response.totalLogs;
        this.totalCheckIns = response.totalCheckIns;
        this.totalCheckOuts = response.totalCheckOuts;
        this.uniqueEmployees = response.uniqueEmployees;
        
        this.isLoading = false;
        this.showSuccess(`Loaded ${response.totalLogs} presence logs`);
      },
      error: (error) => {
        console.error('Error loading presence logs:', error);
        this.showError('Failed to load presence logs');
        this.isLoading = false;
      }
    });
  }

  loadDepartmentSummary(): void {
    const filters = this.filterForm.value;

    this.presenceService.getDepartmentSummary(
      filters.startDate || undefined,
      filters.endDate || undefined,
      filters.period
    ).subscribe({
      next: (response) => {
        console.log('=== DEPARTMENT SUMMARY ===');
        console.log('Stats:', response.departmentStats);
        console.log('=========================');

        this.departmentStats = response.departmentStats;
        this.departmentChartData = Object.keys(response.departmentStats).map(dept => ({
          name: dept,
          ...response.departmentStats[dept]
        }));
      },
      error: (error) => {
        console.error('Error loading department summary:', error);
      }
    });
  }

  applyFilters(): void {
    this.loadPresenceLogs();
    this.loadDepartmentSummary();
  }

  resetFilters(): void {
    this.filterForm.reset({
      period: 'today',
      employeeId: '',
      department: '',
      startDate: '',
      endDate: ''
    });
    this.loadPresenceLogs();
    this.loadDepartmentSummary();
  }

  viewEmployeeDetails(employeeId: string): void {
    this.isLoading = true;
    const filters = this.filterForm.value;

    console.log('=== LOADING EMPLOYEE DETAILS ===');
    console.log('Employee ID:', employeeId);

    this.presenceService.getEmployeePresenceLogs(
      employeeId,
      filters.startDate || undefined,
      filters.endDate || undefined,
      filters.period
    ).subscribe({
      next: (response) => {
        console.log('=== EMPLOYEE DETAILS RESPONSE ===');
        console.log('Employee:', response.employeeName);
        console.log('Department:', response.department);
        console.log('Total Logs:', response.totalLogs);
        console.log('Total Hours:', response.totalHours);
        console.log('=================================');

        this.selectedEmployee = response;
        this.showEmployeeDetails = true;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading employee details:', error);
        this.showError('Failed to load employee details');
        this.isLoading = false;
      }
    });
  }

  closeEmployeeDetails(): void {
    this.showEmployeeDetails = false;
    this.selectedEmployee = null;
  }

  exportToCSV(): void {
    const data = this.dataSource.data;
    if (data.length === 0) {
      this.showError('No data to export');
      return;
    }

    const headers = ['Timestamp', 'Employee ID', 'Employee Name', 'Department', 'Log Type', 'Confidence', 'Location', 'Device ID'];
    const csvData = data.map(log => [
      log.timestamp,
      log.employeeId,
      log.employeeName,
      log.department,
      log.logType,
      log.confidence,
      log.location || '',
      log.deviceId || ''
    ]);

    const csv = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `presence-logs-${new Date().toISOString()}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);

    this.showSuccess('Exported to CSV successfully');
  }

  getLogTypeClass(logType: string): string {
    return logType === 'CHECK_IN' ? 'check-in' : 'check-out';
  }

  getLogTypeIcon(logType: string): string {
    return logType === 'CHECK_IN' ? 'login' : 'logout';
  }

  getConfidenceClass(confidence: number): string {
    if (confidence >= 90) return 'high';
    if (confidence >= 70) return 'medium';
    return 'low';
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
