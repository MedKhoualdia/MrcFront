import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { HR } from '../pages/apps/hr/hr';

@Injectable({
  providedIn: 'root',
})
export class HrService {
  private apiUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  createHr(hr: HR): Observable<any> {
    return this.http.post(`${this.apiUrl}/create-hr`, hr);
  }

  updateHr(id: number | undefined, hr: HR): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, hr);
  }

  deleteHr(id: number | undefined): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getHrById(id: number): Observable<HR> {
    return this.http.get<HR>(`${this.apiUrl}/${id}`);
  }

  getAllHrs(): Observable<HR[]> {
    return this.http.get<HR[]>(`${this.apiUrl}/byRole/HR`);
  }

  uploadProfileImage(file: File, userId: number): Observable<void> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<void>(`${this.apiUrl}/${userId}/profile/image`, formData);
  }
}
