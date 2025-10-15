import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../material.module';
import { Router } from '@angular/router';
import { EmployeeService } from '../../../services/employee.service';
import { CvManagementService } from '../../../services/cv-management.service';
import { BiometricService } from '../../../services/biometric.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { EmployeeCreateRequest, BiometricRegistrationRequest } from '../../../models';

@Component({
  selector: 'app-employee-registration',
  standalone: true,
  imports: [CommonModule, MaterialModule, ReactiveFormsModule],
  templateUrl: './employee-registration.component.html',
  styleUrls: ['./employee-registration.component.scss']
})
export class EmployeeRegistrationComponent implements OnInit {
  currentStep = 0;
  isLinear = true;
  isLoading = false;

  // Form Groups
  basicInfoForm!: FormGroup;
  cvUploadForm!: FormGroup;
  biometricForm!: FormGroup;

  // Data storage
  employeeId: number | null = null;
  employeeNumber: string = ''; // Employee string ID (e.g., "EMP001")
  uploadedCV: File | null = null;
  cvPreview: string = '';
  rawBiometricData: string = '';
  biometricCaptureStatus: 'idle' | 'capturing' | 'success' | 'error' = 'idle';
  capturedImagePreview: string = ''; // For displaying captured face image

  // Departments list
  departments = [
    'Human Resources',
    'IT',
    'Finance',
    'Marketing',
    'Sales',
    'Operations',
    'Customer Service',
    'Research & Development'
  ];

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private cvManagementService: CvManagementService,
    private biometricService: BiometricService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.initializeForms();
  }

  initializeForms(): void {
    // Generate random employee ID for testing
    const randomId = 'EMP' + Math.floor(Math.random() * 90000 + 10000);
    const timestamp = Date.now().toString().slice(-4);
    
    // Step 1: Basic Info - Auto-filled with test data
    this.basicInfoForm = this.fb.group({
      employeeId: [randomId, [Validators.required, Validators.pattern(/^[A-Z0-9]{4,10}$/)]],
      firstName: ['John', [Validators.required, Validators.minLength(2)]],
      lastName: ['Doe', [Validators.required, Validators.minLength(2)]],
      email: [`john.doe${timestamp}@company.com`, [Validators.required, Validators.email]],
      department: ['IT', Validators.required],
      phoneNumber: ['+1-555-0123', [Validators.pattern(/^[0-9+\-\(\)\s]{10,20}$/)]],
      position: ['Software Engineer']
    });

    // Step 2: CV Upload
    this.cvUploadForm = this.fb.group({
      cvFile: [null, Validators.required],
      replaceExisting: [false]
    });

    // Step 3: Biometric (Face Recognition Only)
    this.biometricForm = this.fb.group({
      biometricType: ['FACE_RECOGNITION', Validators.required],
      biometricDataField: ['']
    });
  }

  // Step Navigation
  goToStep(step: number): void {
    this.currentStep = step;
  }

  nextStep(): void {
    if (this.currentStep < 3) {
      this.currentStep++;
    }
  }

  previousStep(): void {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  // Step 1: Create Employee
  async submitBasicInfo(): Promise<void> {
    if (this.basicInfoForm.invalid) {
      this.markFormGroupTouched(this.basicInfoForm);
      return;
    }

    this.isLoading = true;
    const employeeData: EmployeeCreateRequest = this.basicInfoForm.value;

    this.employeeService.createEmployeeV2(employeeData).subscribe({
      next: (employee) => {
        this.employeeId = employee.id!;
        this.employeeNumber = employee.employeeId || this.basicInfoForm.value.employeeId;
        console.log('Employee created with ID:', this.employeeId, 'Employee Number:', this.employeeNumber, 'Full response:', employee);
        this.showSuccess(`Employee created successfully: ${this.employeeNumber}`);
        this.nextStep();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Employee creation error:', error);
        this.showError('Failed to create employee: ' + (error.error?.message || 'Unknown error'));
        this.isLoading = false;
      }
    });
  }

  // Step 2: Upload CV
  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf' && !file.type.includes('word')) {
        this.showError('Please upload a PDF or Word document');
        return;
      }

      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        this.showError('File size should not exceed 5MB');
        return;
      }

      this.uploadedCV = file;
      this.cvUploadForm.patchValue({ cvFile: file });
      this.cvUploadForm.markAsDirty();
      this.cvUploadForm.markAsTouched();
      this.generateCVPreview(file);
      console.log('CV file selected:', file.name, 'Employee ID:', this.employeeId);
    }
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.uploadedCV = file;
      this.cvUploadForm.patchValue({ cvFile: file });
      this.generateCVPreview(file);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  generateCVPreview(file: File): void {
    this.cvPreview = `File: ${file.name}\nSize: ${(file.size / 1024).toFixed(2)} KB\nType: ${file.type}`;
  }

  removeCV(): void {
    this.uploadedCV = null;
    this.cvPreview = '';
    this.cvUploadForm.patchValue({ cvFile: null });
  }

  async submitCV(): Promise<void> {
    if (!this.uploadedCV) {
      this.showError('Please select a CV file');
      return;
    }

    if (!this.employeeId) {
      this.showError('Employee must be created first. Please go back to Step 1.');
      return;
    }

    this.isLoading = true;
    const replaceExisting = this.cvUploadForm.value.replaceExisting || true;

    console.log('Uploading CV:', {
      employeeId: this.employeeId,
      fileName: this.uploadedCV.name,
      fileSize: this.uploadedCV.size,
      replaceExisting: replaceExisting
    });

    this.cvManagementService.uploadEmployeeCV(this.employeeId, this.uploadedCV, replaceExisting).subscribe({
      next: (cv) => {
        console.log('CV upload successful:', cv);
        this.showSuccess('CV uploaded successfully');
        this.nextStep();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('CV upload error:', error);
        this.showError('Failed to upload CV: ' + (error.error?.message || 'Unknown error'));
        this.isLoading = false;
      }
    });
  }

  skipCV(): void {
    this.nextStep();
  }

  // Step 3: Biometric Capture
  startBiometricCapture(): void {
    if (!this.employeeId) {
      this.showError('Employee ID not found');
      return;
    }

    const biometricType = this.biometricForm.value.biometricType;
    this.biometricCaptureStatus = 'capturing';
    
    // Choose capture method based on biometric type
    if (biometricType === 'FACE_RECOGNITION') {
      this.captureFaceRecognition();
    } else {
      // Fallback to simulation for fingerprint/iris
      this.simulateBiometricCapture();
    }
  }

  private captureFaceRecognition(): void {
    this.biometricService.captureFaceViaWebRTC().subscribe({
      next: (base64Image) => {
        this.rawBiometricData = base64Image;
        this.capturedImagePreview = `data:image/jpeg;base64,${base64Image}`;
        this.biometricCaptureStatus = 'success';
        this.biometricForm.patchValue({ biometricDataField: base64Image });
        
        // Log raw biometric data
        console.log('=== RAW BIOMETRIC DATA (Face Recognition) ===');
        console.log('Data Length:', base64Image.length, 'characters');
        console.log('First 100 chars:', base64Image.substring(0, 100));
        console.log('Last 100 chars:', base64Image.substring(base64Image.length - 100));
        console.log('Full Base64 Data:', base64Image);
        console.log('============================================');
        
        this.showSuccess('Face captured successfully!');
      },
      error: (error) => {
        this.biometricCaptureStatus = 'error';
        console.error('Face capture error:', error);
        this.showError('Failed to capture face. Please allow camera access.');
      }
    });
  }

  private simulateBiometricCapture(): void {
    this.biometricService.simulateFingerprintCapture().subscribe({
      next: (data) => {
        this.rawBiometricData = data;
        this.biometricCaptureStatus = 'success';
        this.biometricForm.patchValue({ biometricDataField: data });
        
        // Log raw biometric data
        console.log('=== RAW BIOMETRIC DATA (Simulated Fingerprint) ===');
        console.log('Data Length:', data.length, 'characters');
        console.log('Full Data:', data);
        console.log('==================================================');
        
        this.showSuccess('Biometric data captured successfully');
      },
      error: (error) => {
        this.biometricCaptureStatus = 'error';
        this.showError('Failed to capture biometric data');
      }
    });
  }

  async submitBiometric(): Promise<void> {
    if (!this.rawBiometricData || !this.employeeNumber) {
      this.showError('Please capture face image first');
      return;
    }

    this.isLoading = true;

    const payload = {
      employeeId: this.employeeNumber,
      image: this.rawBiometricData
    };

    console.log('=== FACE REGISTRATION REQUEST ===');
    console.log('POST /api/face/register');
    console.log('Payload:', {
      employeeId: payload.employeeId,
      imageLength: payload.image.length
    });
    console.log('==================================');

    this.biometricService.registerFace(this.employeeNumber, this.rawBiometricData).subscribe({
      next: (response) => {
        console.log('=== FACE REGISTRATION RESPONSE ===');
        console.log('Success:', response.success);
        console.log('Employee ID:', response.employeeId);
        console.log('Image Path:', response.imagePath);
        console.log('Registered At:', response.registeredAt);
        console.log('Message:', response.message);
        console.log('===================================');
        
        if (response.success) {
          this.showSuccess(`Face registered successfully! ${response.message}`);
          this.nextStep();
        } else {
          this.showError('Failed to register face: ' + (response.message || 'Unknown error'));
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Face registration error:', error);
        this.showError('Failed to register face: ' + (error.error?.error || error.error?.message || 'Unknown error'));
        this.isLoading = false;
      }
    });
  }

  skipBiometric(): void {
    this.nextStep();
  }

  // Step 4: Confirmation
  finishRegistration(): void {
    // Open success dialog with employee ID
    const dialogRef = this.dialog.open(RegistrationSuccessDialogComponent, {
      width: '500px',
      disableClose: true,
      data: {
        employeeNumber: this.employeeNumber,
        employeeName: `${this.basicInfoForm.value.firstName} ${this.basicInfoForm.value.lastName}`
      }
    });

    dialogRef.afterClosed().subscribe(() => {
      this.router.navigate(['/dashboards/dashboard1']);
    });
  }

  resetWizard(): void {
    this.currentStep = 0;
    this.employeeId = null;
    this.employeeNumber = '';
    this.uploadedCV = null;
    this.cvPreview = '';
    this.rawBiometricData = '';
    this.capturedImagePreview = '';
    this.biometricCaptureStatus = 'idle';
    this.initializeForms();
  }

  // Helper methods
  get summaryData() {
    return {
      employee: this.basicInfoForm.value,
      cvUploaded: !!this.uploadedCV,
      cvFileName: this.uploadedCV?.name,
      biometricCaptured: !!this.rawBiometricData,
      biometricType: this.biometricForm.value.biometricType
    };
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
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

// Success Dialog Component
@Component({
  selector: 'app-registration-success-dialog',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  template: `
    <div class="success-dialog">
      <div class="dialog-header">
        <mat-icon class="success-icon">check_circle</mat-icon>
        <h2 mat-dialog-title>Registration Complete!</h2>
      </div>
      
      <mat-dialog-content>
        <div class="success-message">
          <p class="welcome-text">Welcome, <strong>{{ data.employeeName }}</strong>!</p>
          <p class="info-text">Your employee registration has been completed successfully.</p>
          
          <div class="employee-id-card">
            <mat-icon>badge</mat-icon>
            <div class="id-details">
              <span class="id-label">Your Employee ID</span>
              <span class="id-value">{{ data.employeeNumber }}</span>
            </div>
          </div>
          
          <div class="important-notice">
            <mat-icon color="warn">info</mat-icon>
            <div class="notice-content">
              <h3>Important Information</h3>
              <p>Please save your Employee ID: <strong>{{ data.employeeNumber }}</strong></p>
              <p>You will need this ID for:</p>
              <ul>
                <li>Daily check-in and check-out</li>
                <li>Face recognition verification</li>
                <li>Accessing the presence system</li>
                <li>All company systems and services</li>
              </ul>
            </div>
          </div>
          
          <div class="next-steps">
            <h4>Next Steps:</h4>
            <ol>
              <li>Save your Employee ID in a secure location</li>
              <li>Use the <strong>Presence Check</strong> page for daily attendance</li>
              <li>Your face has been registered for biometric verification</li>
            </ol>
          </div>
        </div>
      </mat-dialog-content>
      
      <mat-dialog-actions align="end">
        <button mat-raised-button color="primary" (click)="close()">
          <mat-icon>check</mat-icon>
          Got it, Continue
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .success-dialog {
      padding: 0;
    }
    
    .dialog-header {
      text-align: center;
      padding: 24px 24px 16px;
      background: linear-gradient(135deg, #4caf50 0%, #66bb6a 100%);
      color: white;
      
      .success-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        margin: 0 auto 16px;
        display: block;
        animation: scaleIn 0.5s ease-out;
      }
      
      h2 {
        margin: 0;
        font-size: 28px;
        font-weight: 600;
      }
    }
    
    @keyframes scaleIn {
      0% {
        transform: scale(0);
        opacity: 0;
      }
      50% {
        transform: scale(1.1);
      }
      100% {
        transform: scale(1);
        opacity: 1;
      }
    }
    
    mat-dialog-content {
      padding: 24px;
      max-height: 70vh;
    }
    
    .success-message {
      .welcome-text {
        font-size: 20px;
        margin: 0 0 8px 0;
        color: #333;
      }
      
      .info-text {
        color: #666;
        margin: 0 0 24px 0;
      }
    }
    
    .employee-id-card {
      display: flex;
      align-items: center;
      gap: 16px;
      background: #e8f5e9;
      border: 2px solid #4caf50;
      border-radius: 12px;
      padding: 20px;
      margin: 24px 0;
      
      mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        color: #4caf50;
      }
      
      .id-details {
        display: flex;
        flex-direction: column;
        
        .id-label {
          font-size: 12px;
          color: #666;
          text-transform: uppercase;
          font-weight: 500;
        }
        
        .id-value {
          font-size: 32px;
          font-weight: 700;
          color: #2e7d32;
          font-family: monospace;
          letter-spacing: 2px;
        }
      }
    }
    
    .important-notice {
      display: flex;
      gap: 16px;
      background: #fff3e0;
      border-left: 4px solid #ff9800;
      padding: 16px;
      border-radius: 8px;
      margin: 24px 0;
      
      > mat-icon {
        flex-shrink: 0;
        font-size: 24px;
        width: 24px;
        height: 24px;
      }
      
      .notice-content {
        h3 {
          margin: 0 0 12px 0;
          font-size: 16px;
          font-weight: 600;
          color: #e65100;
        }
        
        p {
          margin: 0 0 8px 0;
          color: #666;
          font-size: 14px;
        }
        
        ul {
          margin: 8px 0 0 0;
          padding-left: 20px;
          
          li {
            margin: 4px 0;
            color: #666;
            font-size: 14px;
          }
        }
      }
    }
    
    .next-steps {
      margin-top: 24px;
      padding: 16px;
      background: #f5f5f5;
      border-radius: 8px;
      
      h4 {
        margin: 0 0 12px 0;
        font-size: 16px;
        font-weight: 600;
        color: #333;
      }
      
      ol {
        margin: 0;
        padding-left: 20px;
        
        li {
          margin: 8px 0;
          color: #666;
          font-size: 14px;
          line-height: 1.5;
        }
      }
    }
    
    mat-dialog-actions {
      padding: 16px 24px;
      margin: 0;
      
      button {
        min-width: 160px;
        
        mat-icon {
          margin-right: 8px;
        }
      }
    }
  `]
})
export class RegistrationSuccessDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { employeeNumber: string; employeeName: string },
    private dialogRef: MatDialogRef<RegistrationSuccessDialogComponent>
  ) {}

  close(): void {
    this.dialogRef.close();
  }
}

import { Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
