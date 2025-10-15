import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  PresenceLog,
  PresenceCheckInRequest,
  PresenceCheckOutRequest,
  PresenceStatus,
  PresenceStatistics,
  PresenceScanRequest,
  PresenceScanResponse,
  PresenceStatusResponse
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class PresenceService {
  private apiUrl = `${environment.apiUrl}/api/presence`;

  constructor(private http: HttpClient) {}

  /**
   * Check in employee
   */
  checkIn(request: PresenceCheckInRequest): Observable<PresenceLog> {
    return this.http.post<PresenceLog>(`${this.apiUrl}/check-in`, request);
  }

  /**
   * Check out employee
   */
  checkOut(request: PresenceCheckOutRequest): Observable<PresenceLog> {
    return this.http.post<PresenceLog>(`${this.apiUrl}/check-out`, request);
  }

  /**
   * Get current presence status
   */
  getPresenceStatus(employeeId: number): Observable<PresenceStatus> {
    return this.http.get<PresenceStatus>(`${this.apiUrl}/employee/${employeeId}/status`);
  }

  /**
   * Get presence logs for employee
   */
  getPresenceLogs(employeeId: number, startDate?: Date, endDate?: Date): Observable<PresenceLog[]> {
    let params = new HttpParams();
    if (startDate) {
      params = params.set('startDate', startDate.toISOString());
    }
    if (endDate) {
      params = params.set('endDate', endDate.toISOString());
    }
    return this.http.get<PresenceLog[]>(`${this.apiUrl}/employee/${employeeId}/logs`, { params });
  }

  /**
   * Get presence statistics
   */
  getPresenceStatistics(employeeId: number, startDate?: Date, endDate?: Date): Observable<PresenceStatistics> {
    let params = new HttpParams();
    if (startDate) {
      params = params.set('startDate', startDate.toISOString());
    }
    if (endDate) {
      params = params.set('endDate', endDate.toISOString());
    }
    return this.http.get<PresenceStatistics>(`${this.apiUrl}/employee/${employeeId}/statistics`, { params });
  }

  /**
   * Get all presence logs for today
   */
  getTodayPresenceLogs(): Observable<PresenceLog[]> {
    return this.http.get<PresenceLog[]>(`${this.apiUrl}/today`);
  }

  /**
   * Get absent employees
   */
  getAbsentEmployees(date?: Date): Observable<number[]> {
    let params = new HttpParams();
    if (date) {
      params = params.set('date', date.toISOString());
    }
    return this.http.get<number[]>(`${this.apiUrl}/absent`, { params });
  }

  /**
   * Scan face for check-in/check-out
   * System automatically determines if it's check-in or check-out
   */
  scanFace(employeeId: string, base64Image: string, deviceId?: string, location?: string, ipAddress?: string): Observable<PresenceScanResponse> {
    const payload: PresenceScanRequest = {
      employeeId: employeeId,
      image: base64Image,
      deviceId: deviceId || 'web_terminal_001',
      location: location || 'office_entrance',
      ipAddress: ipAddress || 'unknown'
    };
    
    return this.http.post<PresenceScanResponse>(`${this.apiUrl}/scan`, payload);
  }

  /**
   * Get employee presence status for today
   */
  getPresenceStatusByEmployeeNumber(employeeId: string): Observable<PresenceStatusResponse> {
    return this.http.get<PresenceStatusResponse>(`${this.apiUrl}/status/${employeeId}`);
  }

  /**
   * Get all presence logs with filters (HR)
   */
  getAllPresenceLogs(
    employeeId?: string,
    department?: string,
    startDate?: string,
    endDate?: string,
    period: string = 'today'
  ): Observable<any> {
    let params = new HttpParams().set('period', period);
    
    if (employeeId) params = params.set('employeeId', employeeId);
    if (department) params = params.set('department', department);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    
    return this.http.get<any>(`${this.apiUrl}/logs`, { params });
  }

  /**
   * Get employee presence logs (HR)
   */
  getEmployeePresenceLogs(
    employeeId: string,
    startDate?: string,
    endDate?: string,
    period: string = 'month'
  ): Observable<any> {
    let params = new HttpParams().set('period', period);
    
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    
    return this.http.get<any>(`${this.apiUrl}/logs/employee/${employeeId}`, { params });
  }

  /**
   * Get department summary (HR)
   */
  getDepartmentSummary(
    startDate?: string,
    endDate?: string,
    period: string = 'today'
  ): Observable<any> {
    let params = new HttpParams().set('period', period);
    
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    
    return this.http.get<any>(`${this.apiUrl}/summary/department`, { params });
  }
}
