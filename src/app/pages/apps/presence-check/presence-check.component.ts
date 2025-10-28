import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../material.module';
import { PresenceService } from '../../../services/presence.service';
import { BiometricService } from '../../../services/biometric.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PresenceScanResponse, PresenceStatusResponse } from '../../../models/presence.model';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Component({
  selector: 'app-presence-check',
  standalone: true,
  imports: [CommonModule, MaterialModule, ReactiveFormsModule],
  templateUrl: './presence-check.component.html',
  styleUrls: ['./presence-check.component.scss']
})
export class PresenceCheckComponent implements OnInit {
  presenceForm!: FormGroup;
  statusForm!: FormGroup;
  
  isLoading = false;
  captureStatus: 'idle' | 'capturing' | 'success' | 'error' = 'idle';
  capturedImagePreview: string = '';
  biometricData: string = '';
  
  scanResult: PresenceScanResponse | null = null;
  presenceStatus: PresenceStatusResponse | null = null;
  showScanResult = false;
  showStatusResult = false;

  constructor(
    private fb: FormBuilder,
    private presenceService: PresenceService,
    private biometricService: BiometricService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initializeForms();
  }

  initializeForms(): void {
    this.presenceForm = this.fb.group({
      employeeId: ['', [Validators.required, Validators.minLength(3)]]
    });

    this.statusForm = this.fb.group({
      employeeId: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  // Face Capture
  startCapture(): void {
    this.captureStatus = 'capturing';
    this.showScanResult = false;
    this.captureFace();
  }

  private captureFace(): void {
    this.biometricService.captureFaceViaWebRTC().subscribe({
      next: (base64Image) => {
        this.biometricData = base64Image;
        this.capturedImagePreview = `data:image/jpeg;base64,${base64Image}`;
        this.captureStatus = 'success';
        
        console.log('=== FACE CAPTURED FOR PRESENCE ===');
        console.log('Data Length:', base64Image.length);
        console.log('===================================');
        
        this.showSuccess('Face captured successfully!');
      },
      error: (error) => {
        this.captureStatus = 'error';
        console.error('Face capture error:', error);
        this.showError('Failed to capture face. Please allow camera access.');
      }
    });
  }

  // Scan for Check-in/Check-out
  scanPresence(): void {
    if (this.presenceForm.invalid) {
      this.showError('Please enter a valid Employee ID');
      return;
    }

    if (!this.biometricData) {
      this.showError('Please capture face first');
      return;
    }

    this.isLoading = true;
    const employeeId = this.presenceForm.value.employeeId;

    console.log('=== PRESENCE SCAN REQUEST ===');
    console.log('POST /api/presence/scan');
    console.log('Employee ID:', employeeId);
    console.log('Image Length:', this.biometricData.length);
    console.log('=============================');

    this.presenceService.scanFace(employeeId, this.biometricData).pipe(
      catchError((error: any) => {
        if (error.status === 401) {
          // Handle authentication errors locally without logging out
          this.showError('Face verification failed - please try again');
          this.isLoading = false;
          this.showScanResult = false;
          return throwError(() => new Error('Face verification failed'));
        }
        return throwError(() => error);
      })
    ).subscribe({
      next: (response: PresenceScanResponse) => {
        console.log('=== PRESENCE SCAN RESPONSE ===');
        console.log('Success:', response.success);
        console.log('Verified:', response.verified);
        console.log('Log Type:', response.logType);
        console.log('Employee:', response.employeeName);
        console.log('Timestamp:', response.timestamp);
        console.log('Confidence:', response.confidence);
        console.log('==============================');
        
        this.scanResult = response;
        this.showScanResult = true;
        this.isLoading = false;

        if (response.verified) {
          this.showSuccess(`${response.message}`);
        } else {
          this.showError('Face verification failed');
        }
      },
      error: (error: any) => {
        console.error('Presence scan error:', error);
        const errorMsg = error.error?.error || error.error?.message || 'Scan failed';
        this.showError(errorMsg);
        this.isLoading = false;
        this.showScanResult = false;
      }
    });
  }

  // Check Status
  checkStatus(): void {
    if (this.statusForm.invalid) {
      this.showError('Please enter a valid Employee ID');
      return;
    }

    this.isLoading = true;
    const employeeId = this.statusForm.value.employeeId;

    console.log('=== PRESENCE STATUS REQUEST ===');
    console.log('GET /api/presence/status/' + employeeId);
    console.log('===============================');

    this.presenceService.getPresenceStatusByEmployeeNumber(employeeId).pipe(
      catchError((error: any) => {
        if (error.status === 401) {
          // Handle authentication errors locally without logging out
          this.showError('Failed to get status - please try again');
          this.isLoading = false;
          this.showStatusResult = false;
          return throwError(() => new Error('Status check failed'));
        }
        return throwError(() => error);
      })
    ).subscribe({
      next: (response: PresenceStatusResponse) => {
        console.log('=== PRESENCE STATUS RESPONSE ===');
        console.log('Employee:', response.employeeName);
        console.log('Is Checked In:', response.isCheckedIn);
        console.log('Last Check-in:', response.lastCheckInTime);
        console.log('Last Check-out:', response.lastCheckOutTime);
        console.log('Total Logs Today:', response.totalLogsToday);
        console.log('================================');
        
        this.presenceStatus = response;
        this.showStatusResult = true;
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Status check error:', error);
        const errorMsg = error.error?.error || error.error?.message || 'Failed to get status';
        this.showError(errorMsg);
        this.isLoading = false;
        this.showStatusResult = false;
      }
    });
  }

  // Reset Functions
  resetScan(): void {
    this.presenceForm.reset({ employeeId: '' });
    this.biometricData = '';
    this.capturedImagePreview = '';
    this.captureStatus = 'idle';
    this.scanResult = null;
    this.showScanResult = false;
  }

  resetStatus(): void {
    this.statusForm.reset({ employeeId: '' });
    this.presenceStatus = null;
    this.showStatusResult = false;
  }

  // Helper Methods
  getStatusClass(): string {
    if (!this.presenceStatus) return '';
    return this.presenceStatus.isCheckedIn ? 'checked-in' : 'checked-out';
  }

  getStatusIcon(): string {
    if (!this.presenceStatus) return 'help_outline';
    return this.presenceStatus.isCheckedIn ? 'check_circle' : 'cancel';
  }

  getStatusText(): string {
    if (!this.presenceStatus) return 'Unknown';
    return this.presenceStatus.isCheckedIn ? 'CHECKED IN' : 'CHECKED OUT';
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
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
