export interface BiometricProfile {
  id?: number;
  employeeId?: number;
  biometricType: 'FINGERPRINT' | 'FACE_RECOGNITION' | 'IRIS_SCAN';
  biometricData?: string;
  registeredAt?: Date;
  isActive: boolean;
  lastUsed?: Date;
}

export interface BiometricRegistrationRequest {
  employeeId: number;
  biometricType: 'FINGERPRINT' | 'FACE_RECOGNITION' | 'IRIS_SCAN';
  rawBiometricData: string; // Base64 encoded image or biometric template
  deviceId?: string;
  location?: string;
  captureMethod?: 'WEB_RTC' | 'HARDWARE_SCANNER' | 'MOBILE_APP';
  imageQuality?: 'LOW' | 'MEDIUM' | 'HIGH';
  captureDeviceInfo?: string; // JSON string with device details
}

export interface BiometricVerificationRequest {
  employeeId: number;
  biometricType: 'FINGERPRINT' | 'FACE_RECOGNITION' | 'IRIS_SCAN';
  biometricData: string;
}

export interface BiometricVerificationResponse {
  biometricType: 'FINGERPRINT' | 'FACE_RECOGNITION' | 'IRIS_SCAN';
  employeeId: number;
  verified: boolean;
}

// New Face API Response Interfaces
export interface FaceRegistrationResponse {
  success: boolean;
  imagePath: string;
  registeredAt: string;
  employeeId: string; // Employee number string (e.g., "EMP001")
  message: string;
}

export interface FaceVerificationResponse {
  success: boolean;
  confidence: number;
  verified: boolean;
  verifiedAt: string;
  employeeId: string; // Employee number string (e.g., "EMP001")
  message: string | null;
}
