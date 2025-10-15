import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../material.module';
import { BiometricService } from '../../../services/biometric.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FaceVerificationResponse } from '../../../models';

@Component({
  selector: 'app-biometric-verification',
  standalone: true,
  imports: [CommonModule, MaterialModule, ReactiveFormsModule],
  templateUrl: './biometric-verification.component.html',
  styleUrls: ['./biometric-verification.component.scss']
})
export class BiometricVerificationComponent implements OnInit {
  verificationForm!: FormGroup;
  isLoading = false;
  captureStatus: 'idle' | 'capturing' | 'success' | 'error' = 'idle';
  capturedImagePreview: string = '';
  biometricData: string = '';
  verificationResult: FaceVerificationResponse | null = null;
  showResult = false;

  constructor(
    private fb: FormBuilder,
    private biometricService: BiometricService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm(): void {
    this.verificationForm = this.fb.group({
      employeeId: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  startCapture(): void {
    this.captureStatus = 'capturing';
    this.showResult = false;
    this.captureFace();
  }

  private captureFace(): void {
    this.biometricService.captureFaceViaWebRTC().subscribe({
      next: (base64Image) => {
        this.biometricData = base64Image;
        this.capturedImagePreview = `data:image/jpeg;base64,${base64Image}`;
        this.captureStatus = 'success';
        
        console.log('=== CAPTURED BIOMETRIC DATA ===');
        console.log('Data Length:', base64Image.length);
        console.log('First 100 chars:', base64Image.substring(0, 100));
        console.log('================================');
        
        this.showSuccess('Face captured successfully!');
      },
      error: (error) => {
        this.captureStatus = 'error';
        console.error('Capture error:', error);
        this.showError('Failed to capture face. Please allow camera access.');
      }
    });
  }

  private simulateCapture(): void {
    this.biometricService.simulateFingerprintCapture().subscribe({
      next: (data) => {
        this.biometricData = data;
        this.captureStatus = 'success';
        console.log('Simulated biometric data:', data);
        this.showSuccess('Biometric data captured successfully!');
      },
      error: (error) => {
        this.captureStatus = 'error';
        this.showError('Failed to capture biometric data');
      }
    });
  }

  verifyBiometric(): void {
    if (this.verificationForm.invalid) {
      this.showError('Please enter a valid Employee ID');
      return;
    }

    if (!this.biometricData) {
      this.showError('Please capture biometric data first');
      return;
    }

    this.isLoading = true;
    const employeeId = this.verificationForm.value.employeeId;

    const requestPayload = {
      employeeId: employeeId,
      image: this.biometricData
    };

    console.log('=== FACE VERIFICATION REQUEST ===');
    console.log('URL: http://localhost:8080/api/face/verify');
    console.log('Method: POST');
    console.log('Payload:', { employeeId: requestPayload.employeeId, imageLength: requestPayload.image.length });
    console.log('==================================');

    this.biometricService.verifyFace(employeeId, this.biometricData).subscribe({
      next: (response) => {
        console.log('=== FACE VERIFICATION RESPONSE ===');
        console.log('Success:', response.success);
        console.log('Verified:', response.verified);
        console.log('Confidence:', response.confidence);
        console.log('Employee ID:', response.employeeId);
        console.log('Verified At:', response.verifiedAt);
        console.log('Message:', response.message);
        console.log('===================================');
        
        this.verificationResult = response;
        this.showResult = true;
        this.isLoading = false;

        if (response.verified) {
          this.showSuccess(`✅ Verification Successful! (Confidence: ${response.confidence}%)`);
        } else {
          this.showError('❌ Verification Failed!');
        }
      },
      error: (error) => {
        console.error('Face verification error:', error);
        this.showError('Verification failed: ' + (error.error?.message || error.error?.error || 'Unknown error'));
        this.isLoading = false;
        this.showResult = false;
      }
    });
  }

  reset(): void {
    this.verificationForm.reset({
      employeeId: ''
    });
    this.biometricData = '';
    this.capturedImagePreview = '';
    this.captureStatus = 'idle';
    this.verificationResult = null;
    this.showResult = false;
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
