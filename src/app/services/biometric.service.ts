import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  BiometricProfile,
  BiometricRegistrationRequest,
  BiometricVerificationRequest,
  BiometricVerificationResponse,
  FaceRegistrationResponse,
  FaceVerificationResponse
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class BiometricService {
  private apiUrl = `${environment.apiUrl}/api/biometric`;
  private faceApiUrl = `${environment.apiUrl}/api/face`;

  constructor(private http: HttpClient) {}

  /**
   * Register face for employee using simplified API
   * @param employeeId - Employee number string (e.g., "EMP001")
   * @param base64Image - Base64 encoded image string
   */
  registerFace(employeeId: string, base64Image: string): Observable<FaceRegistrationResponse> {
    const payload = {
      employeeId: employeeId,
      image: base64Image
    };
    return this.http.post<FaceRegistrationResponse>(`${this.faceApiUrl}/register`, payload);
  }

  /**
   * Register biometric data for employee (legacy method)
   */
  registerBiometric(request: BiometricRegistrationRequest): Observable<BiometricProfile> {
    return this.http.post<BiometricProfile>(`${this.apiUrl}/register`, request);
  }

  /**
   * Get employee biometric profiles
   */
  getEmployeeBiometricProfiles(employeeId: number): Observable<BiometricProfile[]> {
    return this.http.get<BiometricProfile[]>(`${this.apiUrl}/employee/${employeeId}`);
  }

  /**
   * Verify face using new face API
   * @param employeeId - Employee number string (e.g., "EMP001")
   * @param base64Image - Base64 encoded image string
   */
  verifyFace(employeeId: string, base64Image: string): Observable<FaceVerificationResponse> {
    const payload = {
      employeeId: employeeId,
      image: base64Image
    };
    return this.http.post<FaceVerificationResponse>(`${this.faceApiUrl}/verify`, payload);
  }

  /**
   * Verify biometric data using POST with JSON payload (legacy)
   */
  verifyBiometric(employeeId: number, biometricData: string, biometricType: 'FINGERPRINT' | 'FACE_RECOGNITION' | 'IRIS_SCAN'): Observable<BiometricVerificationResponse> {
    const request: BiometricVerificationRequest = {
      employeeId: employeeId,
      biometricData: biometricData,
      biometricType: biometricType
    };
    return this.http.post<BiometricVerificationResponse>(`${this.apiUrl}/verify`, request);
  }

  /**
   * Delete biometric profile
   */
  deleteBiometricProfile(profileId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${profileId}`);
  }

  /**
   * Update biometric profile status
   */
  updateBiometricStatus(profileId: number, isActive: boolean): Observable<BiometricProfile> {
    return this.http.patch<BiometricProfile>(`${this.apiUrl}/${profileId}/status`, { isActive });
  }

  /**
   * Capture face image using WebRTC camera
   */
  captureFaceViaWebRTC(): Observable<string> {
    return new Observable(observer => {
      navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        } 
      })
      .then(stream => {
        const video = document.createElement('video');
        video.srcObject = stream;
        video.play();

        // Wait for video to be ready
        video.onloadedmetadata = () => {
          setTimeout(() => {
            // Create canvas and capture frame
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              
              // Convert to base64 (JPEG format for smaller size)
              const base64Image = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
              
              // Stop the camera stream
              stream.getTracks().forEach(track => track.stop());
              
              observer.next(base64Image);
              observer.complete();
            } else {
              observer.error('Failed to get canvas context');
            }
          }, 2000); // 2 second delay for user to position face
        };
      })
      .catch(error => {
        console.error('Camera access error:', error);
        observer.error(error);
      });
    });
  }

  /**
   * Get device information for biometric capture
   */
  getCaptureDeviceInfo(): string {
    return JSON.stringify({
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Simulate fingerprint capture (for demo purposes)
   */
  simulateFingerprintCapture(): Observable<string> {
    // In production, this would interact with actual biometric hardware
    return new Observable(observer => {
      setTimeout(() => {
        const mockBiometricData = this.generateMockBiometricData();
        observer.next(mockBiometricData);
        observer.complete();
      }, 2000);
    });
  }

  /**
   * Generate mock biometric data for testing
   */
  private generateMockBiometricData(): string {
    const randomData = Array.from({ length: 32 }, () =>
      Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
    ).join('');
    return `FINGERPRINT_${randomData}`;
  }
}
