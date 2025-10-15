import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { EmployeeCV, CVStatistics } from '../models';

interface ApiResponse<T> {
  data: T;
  success: boolean;
  total?: number;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class CvManagementService {
  private apiUrl = `${environment.apiUrl}/api/employee-cv`;

  constructor(private http: HttpClient) {}

  /**
   * Upload CV for a specific employee
   */
  uploadEmployeeCV(employeeId: number, cvFile: File, replaceExisting: boolean = true): Observable<EmployeeCV> {
    const formData = new FormData();
    formData.append('cvFile', cvFile);

    const params = new HttpParams()
      .set('employeeId', employeeId.toString())
      .set('replaceExisting', replaceExisting.toString());

    return this.http.post<EmployeeCV>(`${this.apiUrl}/upload`, formData, { params });
  }

  /**
   * Get employee CV by employee ID
   */
  getEmployeeCV(employeeId: number): Observable<EmployeeCV> {
    return this.http.get<EmployeeCV>(`${this.apiUrl}/employee/${employeeId}`);
  }

  /**
   * Search CVs by keyword/skills
   */
  searchCVs(keyword: string): Observable<EmployeeCV[]> {
    const params = new HttpParams().set('keyword', keyword);
    return this.http.get<EmployeeCV[]>(`${this.apiUrl}/search`, { params });
  }

  /**
   * Get combined statistics (CV + Biometric + Presence)
   */
  getEmployeeStatistics(employeeId: number): Observable<CVStatistics> {
    return this.http.get<CVStatistics>(`${this.apiUrl}/employee/${employeeId}/statistics`);
  }

  /**
   * Update CV status
   */
  updateCVStatus(cvId: number, status: string): Observable<EmployeeCV> {
    return this.http.patch<EmployeeCV>(`${this.apiUrl}/${cvId}/status`, { status });
  }

  /**
   * Delete employee CV
   */
  deleteEmployeeCV(employeeId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/employee/${employeeId}`);
  }

  /**
   * Get all employee CVs
   */
  getAllEmployeeCVs(): Observable<EmployeeCV[]> {
    return this.http.get<ApiResponse<EmployeeCV[]>>(`${this.apiUrl}/all`).pipe(
      map(response => response.data || [])
    );
  }

  /**
   * Download CV by employee number
   */
  downloadCVByEmployeeNumber(employeeNumber: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/download/${employeeNumber}`, {
      responseType: 'blob'
    });
  }

  /**
   * Download CV by email
   */
  downloadCVByEmail(email: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/cvs/download/${encodeURIComponent(email)}`, {
      responseType: 'blob'
    });
  }
}
