import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { RecruitmentCV, JobDescription, CVSearchResult } from '../models';

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class HrRecruitmentService {
  private apiUrl = `${environment.apiUrl}/api/hr`;

  constructor(private http: HttpClient) {}

  /**
   * Upload CV for recruitment with AI analysis
   */
  uploadRecruitmentCV(file: File, candidateName: string, email: string): Observable<RecruitmentCV> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('candidateName', candidateName);
    formData.append('email', email);

    return this.http.post<ApiResponse<RecruitmentCV>>(`${this.apiUrl}/upload-cv`, formData).pipe(
      map(response => response.data)
    );
  }

  /**
   * AI-powered CV ranking against job description
   */
  searchBestCandidates(jobDescription: JobDescription): Observable<RecruitmentCV[]> {
    return this.http.post<ApiResponse<RecruitmentCV[]>>(`${this.apiUrl}/search-best`, jobDescription).pipe(
      map(response => response.data || [])
    );
  }

  /**
   * Get all recruitment CVs
   */
  getAllRecruitmentCVs(): Observable<RecruitmentCV[]> {
    return this.http.get<ApiResponse<RecruitmentCV[]>>(`${this.apiUrl}/cvs`).pipe(
      map(response => response.data || [])
    );
  }

  /**
   * Get specific CV by ID
   */
  getRecruitmentCVById(id: number): Observable<RecruitmentCV> {
    return this.http.get<ApiResponse<RecruitmentCV>>(`${this.apiUrl}/cvs/${id}`).pipe(
      map(response => response.data)
    );
  }

  /**
   * Delete recruitment CV
   */
  deleteRecruitmentCV(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/cvs/${id}`);
  }

  /**
   * Download CV file by ID
   */
  downloadCV(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/cvs/${id}/download`, {
      responseType: 'blob'
    });
  }

  /**
   * Download CV file by email (using query parameter)
   */
  downloadCVByEmail(email: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/cvs/download`, {
      params: { email },
      responseType: 'blob'
    });
  }

  /**
   * Update CV status
   */
  updateCVStatus(id: number, status: string): Observable<RecruitmentCV> {
    return this.http.patch<ApiResponse<RecruitmentCV>>(`${this.apiUrl}/cvs/${id}/status?status=${status}`, null).pipe(
      map(response => response.data)
    );
  }
}
