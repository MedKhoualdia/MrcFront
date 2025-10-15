import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MaterialModule } from '../../../material.module';
import { CvManagementService } from '../../../services/cv-management.service';
import { HrRecruitmentService } from '../../../services/hr-recruitment.service';
import { EmployeeCV, RecruitmentCV, JobDescription } from '../../../models';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { CVDetailDialogComponent } from './cv-detail-dialog/cv-detail-dialog.component';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-hr-cv-search',
  standalone: true,
  imports: [CommonModule, MaterialModule, FormsModule, ReactiveFormsModule],
  templateUrl: './hr-cv-search.component.html',
  styleUrls: ['./hr-cv-search.component.scss']
})
export class HrCvSearchComponent implements OnInit {
  searchMode: 'employee' | 'recruitment' = 'employee';
  searchKeyword = new FormControl('');
  isLoading = false;
  
  // Table configuration for Employee CVs
  displayedColumns: string[] = ['employeeNumber', 'employeeName', 'email', 'department', 'position', 'fileName', 'uploadDate', 'status', 'actions'];
  dataSource = new MatTableDataSource<EmployeeCV>([]);
  
  // Employee CVs (internal talent)
  employeeCVs: EmployeeCV[] = [];
  filteredEmployeeCVs: EmployeeCV[] = [];

  // Recruitment CVs (hiring pipeline)
  recruitmentCVs: RecruitmentCV[] = [];
  filteredRecruitmentCVs: RecruitmentCV[] = [];

  // Best CV Search
  showBestCVSearch = true;
  bestCVSearchForm!: FormGroup;
  rankedCVs: RecruitmentCV[] = [];
  isSearchingBest = false;

  // Statistics
  totalCVs = 0;
  activeCVs = 0;
  underReviewCVs = 0;

  constructor(
    private cvManagementService: CvManagementService,
    private hrRecruitmentService: HrRecruitmentService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initBestCVSearchForm();
    this.loadAllCVs();
    this.setupSearch();
  }

  initBestCVSearchForm(): void {
    this.bestCVSearchForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      requiredSkills: ['', Validators.required],
      experienceLevel: ['', Validators.required],
      fullDescription: ['']
    });
  }

  setupSearch(): void {
    this.searchKeyword.valueChanges.subscribe(keyword => {
      if (this.searchMode === 'employee') {
        // For employee mode, use table filtering
        this.dataSource.filter = (keyword || '').trim().toLowerCase();
      } else if (keyword && keyword.length > 2) {
        this.performSearch(keyword);
      } else if (!keyword) {
        this.resetSearch();
      }
    });
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
  }

  switchMode(mode: 'employee' | 'recruitment'): void {
    this.searchMode = mode;
    this.searchKeyword.setValue('');
    this.loadAllCVs();
  }

  loadAllCVs(): void {
    this.isLoading = true;
    if (this.searchMode === 'employee') {
      this.cvManagementService.getAllEmployeeCVs().subscribe({
        next: (cvs) => {
          // Ensure we always have an array
          this.employeeCVs = Array.isArray(cvs) ? cvs : [];
          this.filteredEmployeeCVs = Array.isArray(cvs) ? cvs : [];
          this.dataSource.data = this.employeeCVs; // Update table dataSource
          this.updateStatistics();
          this.isLoading = false;
        },
        error: (error: any) => {
          this.showError('Failed to load employee CVs');
          this.isLoading = false;
        }
      });
    } else {
      this.hrRecruitmentService.getAllRecruitmentCVs().subscribe({
        next: (cvs) => {
          // Ensure we always have an array
          this.recruitmentCVs = Array.isArray(cvs) ? cvs : [];
          this.filteredRecruitmentCVs = Array.isArray(cvs) ? cvs : [];
          this.updateStatistics();
          this.isLoading = false;
        },
        error: (error: any) => {
          this.showError('Failed to load recruitment CVs');
          this.isLoading = false;
        }
      });
    }
  }

  performSearch(keyword: string): void {
    this.isLoading = true;
    if (this.searchMode === 'employee') {
      this.cvManagementService.searchCVs(keyword).subscribe({
        next: (results) => {
          this.filteredEmployeeCVs = results;
          this.isLoading = false;
        },
        error: (error) => {
          this.showError('Search failed');
          this.isLoading = false;
        }
      });
    } else {
      // For recruitment CVs, filter locally or implement backend search
      this.filteredRecruitmentCVs = this.recruitmentCVs.filter(cv =>
        (cv.extractedText && cv.extractedText.toLowerCase().includes(keyword.toLowerCase())) ||
        cv.candidateName.toLowerCase().includes(keyword.toLowerCase()) ||
        cv.email.toLowerCase().includes(keyword.toLowerCase())
      );
      this.isLoading = false;
    }
  }

  resetSearch(): void {
    if (this.searchMode === 'employee') {
      this.filteredEmployeeCVs = this.employeeCVs;
    } else {
      this.filteredRecruitmentCVs = this.recruitmentCVs;
    }
  }

  viewCVDetails(cv: EmployeeCV | RecruitmentCV): void {
    this.dialog.open(CVDetailDialogComponent, {
      width: '800px',
      data: { cv, mode: this.searchMode }
    });
  }

  openCVDetail(cv: EmployeeCV | RecruitmentCV, mode: 'employee' | 'recruitment'): void {
    this.dialog.open(CVDetailDialogComponent, {
      width: '800px',
      data: { cv, mode }
    });
  }

  downloadCV(cv: EmployeeCV | RecruitmentCV): void {
    if (this.searchMode === 'employee') {
      const employeeCv = cv as EmployeeCV;
      if (!employeeCv.employeeNumber) {
        this.showError('Employee number not available');
        return;
      }

      this.cvManagementService.downloadCVByEmployeeNumber(employeeCv.employeeNumber).subscribe({
        next: (blob: Blob) => {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = employeeCv.fileName || `CV_${employeeCv.employeeName}.pdf`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
          this.showSuccess('CV downloaded successfully');
        },
        error: (error: any) => {
          this.showError('Failed to download CV');
        }
      });
    } else {
      const recruitmentCv = cv as RecruitmentCV;
      if (recruitmentCv.id) {
        this.hrRecruitmentService.downloadCV(recruitmentCv.id).subscribe({
          next: (blob: Blob) => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = recruitmentCv.fileName;
            a.click();
            window.URL.revokeObjectURL(url);
            this.showSuccess('CV downloaded successfully');
          },
          error: (error: any) => {
            this.showError('Failed to download CV');
          }
        });
      }
    }
  }

  deleteCV(cv: EmployeeCV | RecruitmentCV): void {
    if (confirm('Are you sure you want to delete this CV?')) {
      if (this.searchMode === 'employee') {
        const employeeCv = cv as EmployeeCV;
        if (employeeCv.cvId) {
          this.cvManagementService.deleteEmployeeCV(employeeCv.employeeId || 0).subscribe({
            next: () => {
              this.showSuccess('CV deleted successfully');
              this.loadAllCVs();
            },
            error: (error: any) => {
              this.showError('Failed to delete CV');
            }
          });
        }
      } else {
        const recruitmentCv = cv as RecruitmentCV;
        if (recruitmentCv.id) {
          this.hrRecruitmentService.deleteRecruitmentCV(recruitmentCv.id).subscribe({
            next: () => {
              this.showSuccess('CV deleted successfully');
              this.loadAllCVs();
            },
            error: (error: any) => {
              this.showError('Failed to delete CV');
            }
          });
        }
      }
    }
  }

  updateCVStatus(cv: EmployeeCV | RecruitmentCV, status: string): void {
    if (this.searchMode === 'employee') {
      const employeeCv = cv as EmployeeCV;
      if (!employeeCv.cvId) return;
      
      this.cvManagementService.updateCVStatus(employeeCv.cvId, status).subscribe({
        next: () => {
          this.showSuccess(`Status updated to ${status}`);
          this.loadAllCVs();
        },
        error: (error: any) => {
          this.showError('Failed to update status');
        }
      });
    } else {
      const recruitmentCv = cv as RecruitmentCV;
      if (!recruitmentCv.id) return;
      
      this.hrRecruitmentService.updateCVStatus(recruitmentCv.id, status).subscribe({
        next: () => {
          this.showSuccess(`Status updated to ${status}`);
          this.loadAllCVs();
        },
        error: (error: any) => {
          this.showError('Failed to update status');
        }
      });
    }
  }

  extractSkills(text: string | undefined | null): string[] {
    if (!text) {
      return [];
    }
    const commonSkills = ['Java', 'Python', 'JavaScript', 'TypeScript', 'Angular', 'React', 'Node.js', 'SQL', 'MongoDB', 'AWS', 'Docker', 'Kubernetes', 'Git', 'Agile', 'Scrum'];
    return commonSkills.filter(skill => text.toLowerCase().includes(skill.toLowerCase())).slice(0, 5);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'ACTIVE': return 'primary';
      case 'INACTIVE': 
      case 'ARCHIVED': 
      case 'REJECTED': return 'warn';
      case 'UNDER_REVIEW': return 'accent';
      case 'PENDING_INTERVIEW': return 'accent';
      case 'HIRED': return 'primary';
      default: return 'basic';
    }
  }

  updateStatistics(): void {
    if (this.searchMode === 'employee') {
      const cvs = Array.isArray(this.employeeCVs) ? this.employeeCVs : [];
      this.totalCVs = cvs.length;
      this.activeCVs = cvs.filter(cv => cv.status === 'ACTIVE').length;
      this.underReviewCVs = cvs.filter(cv => cv.status === 'UNDER_REVIEW').length;
    } else {
      const cvs = Array.isArray(this.recruitmentCVs) ? this.recruitmentCVs : [];
      this.totalCVs = cvs.length;
      this.activeCVs = cvs.filter(cv => cv.status === 'ACTIVE' || !cv.status).length;
      this.underReviewCVs = cvs.filter(cv => cv.status === 'UNDER_REVIEW').length;
    }
  }

  toggleBestCVSearch(): void {
    this.showBestCVSearch = !this.showBestCVSearch;
    if (!this.showBestCVSearch) {
      this.rankedCVs = [];
      this.bestCVSearchForm.reset();
    }
  }

  searchBestCVs(): void {
    if (this.bestCVSearchForm.invalid) {
      this.showError('Please fill in all required fields');
      return;
    }

    this.isSearchingBest = true;
    const jobDescription: JobDescription = this.bestCVSearchForm.value;

    this.hrRecruitmentService.searchBestCandidates(jobDescription).subscribe({
      next: (rankedCVs) => {
        this.rankedCVs = Array.isArray(rankedCVs) ? rankedCVs : [];
        this.isSearchingBest = false;
        this.showSuccess(`Found ${this.rankedCVs.length} matching CVs`);
      },
      error: (error) => {
        console.error('Search error:', error);
        this.showError('Failed to search CVs');
        this.isSearchingBest = false;
      }
    });
  }

  clearBestSearch(): void {
    this.rankedCVs = [];
    this.bestCVSearchForm.reset();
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
