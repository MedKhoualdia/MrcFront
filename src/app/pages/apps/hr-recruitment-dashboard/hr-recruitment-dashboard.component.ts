import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { MaterialModule } from '../../../material.module';
import { HrRecruitmentService } from '../../../services/hr-recruitment.service';
import { RecruitmentCV, EmployeeCV, JobDescription, CVSearchResult } from '../../../models';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-hr-recruitment-dashboard',
  standalone: true,
  imports: [CommonModule, MaterialModule, ReactiveFormsModule],
  templateUrl: './hr-recruitment-dashboard.component.html',
  styleUrls: ['./hr-recruitment-dashboard.component.scss']
})
export class HrRecruitmentDashboardComponent implements OnInit {
  activeTab = 0;
  isLoading = false;
  isSearching = false;

  // Upload Form
  uploadForm!: FormGroup;
  selectedFile: File | null = null;

  // Job Matching Form
  jobForm!: FormGroup;
  
  // Results
  uploadedCVs: RecruitmentCV[] = [];
  rankedCandidates: RecruitmentCV[] = [];
  
  // Statistics
  stats = {
    totalCVs: 0,
    averageMatchScore: 0,
    topMatches: 0,
    recentUploads: 0
  };

  // Experience levels
  experienceLevels = ['Entry Level', 'Junior', 'Mid-Level', 'Senior', 'Lead', 'Executive'];

  // Common skills for suggestions
  commonSkills = [
    'Java', 'Python', 'JavaScript', 'TypeScript', 'Angular', 'React', 'Vue.js',
    'Node.js', 'Spring Boot', 'Django', 'SQL', 'MongoDB', 'PostgreSQL',
    'AWS', 'Azure', 'Docker', 'Kubernetes', 'Git', 'CI/CD', 'Agile', 'Scrum'
  ];

  constructor(
    private fb: FormBuilder,
    private hrService: HrRecruitmentService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initializeForms();
    this.loadUploadedCVs();
    // this.setupJobFormListener(); // Disabled auto-search - use manual search button instead
  }

  initializeForms(): void {
    this.uploadForm = this.fb.group({
      file: [null, Validators.required],
      candidateName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]]
    });

    this.jobForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', [Validators.required, Validators.minLength(50)]],
      requiredSkills: this.fb.array([]),
      experienceLevel: [''],
      department: [''],
      location: [''],
      employmentType: ['Full-time']
    });
  }

  setupJobFormListener(): void {
    this.jobForm.valueChanges
      .pipe(
        debounceTime(1000),
        distinctUntilChanged()
      )
      .subscribe(() => {
        if (this.jobForm.valid && this.uploadedCVs.length > 0) {
          this.performAIMatching();
        }
      });
  }

  // Skills Array Methods
  get requiredSkills(): FormArray {
    return this.jobForm.get('requiredSkills') as FormArray;
  }

  addSkill(skill?: string): void {
    this.requiredSkills.push(this.fb.control(skill || '', Validators.required));
  }

  removeSkill(index: number): void {
    this.requiredSkills.removeAt(index);
  }

  addCommonSkill(skill: string): void {
    if (!this.requiredSkills.value.includes(skill)) {
      this.addSkill(skill);
    }
  }

  // File Upload Methods
  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf' && !file.type.includes('word')) {
        this.showError('Please upload a PDF or Word document');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        this.showError('File size should not exceed 5MB');
        return;
      }
      this.selectedFile = file;
      this.uploadForm.patchValue({ file });
    }
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.selectedFile = file;
      this.uploadForm.patchValue({ file });
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  uploadCV(): void {
    if (this.uploadForm.invalid || !this.selectedFile) {
      this.markFormGroupTouched(this.uploadForm);
      return;
    }

    this.isLoading = true;
    const { candidateName, email } = this.uploadForm.value;

    this.hrService.uploadRecruitmentCV(this.selectedFile, candidateName, email).subscribe({
      next: (cv) => {
        this.showSuccess(`CV for ${candidateName} uploaded successfully with AI analysis`);
        this.uploadedCVs.unshift(cv);
        this.updateStatistics();
        this.resetUploadForm();
        this.isLoading = false;
        
        // Automatically trigger AI matching if job description exists
        if (this.jobForm.valid) {
          this.performAIMatching();
        }
      },
      error: (error) => {
        this.showError('Failed to upload CV: ' + (error.error?.message || 'Unknown error'));
        this.isLoading = false;
      }
    });
  }

  resetUploadForm(): void {
    this.uploadForm.reset({ employmentType: 'Full-time' });
    this.selectedFile = null;
  }

  // AI Matching Methods
  performAIMatching(): void {
    if (this.jobForm.invalid) {
      return;
    }

    this.isSearching = true;
    const formValue = this.jobForm.value;
    
    // Transform requiredSkills array to comma-separated string
    const jobDescription: JobDescription = {
      ...formValue,
      requiredSkills: Array.isArray(formValue.requiredSkills) 
        ? formValue.requiredSkills.join(', ') 
        : formValue.requiredSkills || ''
    };

    this.hrService.searchBestCandidates(jobDescription).subscribe({
      next: (results) => {
        this.rankedCandidates = results.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));
        this.updateStatistics();
        this.isSearching = false;
        
        if (results.length > 0) {
          this.showSuccess(`Found ${results.length} matching candidates`);
          this.activeTab = 2; // Switch to results tab
        } else {
          this.showInfo('No matching candidates found');
        }
      },
      error: (error) => {
        this.showError('AI matching failed: ' + (error.error?.message || 'Unknown error'));
        this.isSearching = false;
      }
    });
  }

  manualSearch(): void {
    this.performAIMatching();
  }

  // Data Loading
  loadUploadedCVs(): void {
    this.isLoading = true;
    this.hrService.getAllRecruitmentCVs().subscribe({
      next: (cvs) => {
        this.uploadedCVs = cvs;
        this.updateStatistics();
        this.isLoading = false;
      },
      error: (error) => {
        this.showError('Failed to load CVs');
        this.isLoading = false;
      }
    });
  }

  // Statistics
  updateStatistics(): void {
    this.stats.totalCVs = this.uploadedCVs.length;
    this.stats.topMatches = this.rankedCandidates.filter(c => (c.relevanceScore || 0) >= 0.7).length;
    this.stats.recentUploads = this.uploadedCVs.filter(cv => {
      const uploadDate = new Date(cv.uploadDate!);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return uploadDate >= weekAgo;
    }).length;

    if (this.rankedCandidates.length > 0) {
      const sum = this.rankedCandidates.reduce((acc, c) => acc + ((c.relevanceScore || 0) * 100), 0);
      this.stats.averageMatchScore = Math.round(sum / this.rankedCandidates.length);
    }
  }

  // CV Actions
  deleteCV(cv: RecruitmentCV): void {
    if (!cv.id || !confirm(`Delete CV for ${cv.candidateName}?`)) {
      return;
    }

    this.hrService.deleteRecruitmentCV(cv.id).subscribe({
      next: () => {
        this.uploadedCVs = this.uploadedCVs.filter(c => c.id !== cv.id);
        this.rankedCandidates = this.rankedCandidates.filter(r => r.id !== cv.id);
        this.updateStatistics();
        this.showSuccess('CV deleted successfully');
      },
      error: (error) => {
        this.showError('Failed to delete CV');
      }
    });
  }

  downloadCV(cv: RecruitmentCV | EmployeeCV): void {
    const recruitmentCv = cv as RecruitmentCV;
    if (!recruitmentCv.email) {
      this.showError('Cannot download CV: Email address is missing');
      return;
    }

    // Show loading feedback
    this.showInfo('Preparing CV download...');

    // Use the HR Service to download by email
    this.hrService.downloadCVByEmail(recruitmentCv.email).subscribe({
      next: (blob: Blob) => {
        // Check if blob is valid
        if (!blob || blob.size === 0) {
          this.showError('Downloaded file is empty');
          return;
        }

        // Create download link
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = recruitmentCv.fileName || `CV_${recruitmentCv.candidateName}.pdf`;
        document.body.appendChild(a);
        a.click();
        
        // Cleanup
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        this.showSuccess(`CV for ${recruitmentCv.candidateName} downloaded successfully`);
      },
      error: (error: any) => {
        console.error('Download error:', error);
        const errorMessage = error.error?.message || error.message || 'Unknown error';
        this.showError(`Failed to download CV: ${errorMessage}`);
      }
    });
  }

  // UI Helpers
  getMatchColor(percentage: number): string {
    if (percentage >= 80) return 'primary';
    if (percentage >= 60) return 'accent';
    return 'warn';
  }

  getMatchIcon(percentage: number): string {
    if (percentage >= 80) return 'star';
    if (percentage >= 60) return 'thumb_up';
    return 'info';
  }

  getCandidateName(cv: RecruitmentCV | EmployeeCV): string {
    return (cv as RecruitmentCV).candidateName || '';
  }

  getCandidateEmail(cv: RecruitmentCV | EmployeeCV): string {
    return (cv as RecruitmentCV).email || '';
  }

  exportResults(): void {
    if (this.rankedCandidates.length === 0) {
      this.showError('No results to export');
      return;
    }

    const data = this.rankedCandidates.map(r => ({
      Candidate: r.candidateName,
      Email: r.email,
      'Match %': ((r.relevanceScore || 0) * 100).toFixed(2),
      'Matched Skills': (r.matchedSkills || []).join(', '),
      'Highlights': (r.highlights || []).slice(0, 2).join(' | ')
    }));

    const csv = this.convertToCSV(data);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recruitment-results-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    this.showSuccess('Results exported');
  }

  private convertToCSV(data: any[]): string {
    if (data.length === 0) return '';
    const headers = Object.keys(data[0]);
    const rows = data.map(row => headers.map(header => `"${row[header]}"`).join(','));
    return [headers.join(','), ...rows].join('\n');
  }

  // Helper Methods
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      formGroup.get(key)?.markAsTouched();
    });
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
  }

  private showInfo(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 4000 });
  }
}
