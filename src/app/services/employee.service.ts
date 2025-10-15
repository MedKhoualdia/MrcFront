import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { Employee } from '../pages/apps/employee/employee';
import { Employee as EmployeeModel, EmployeeCreateRequest } from '../models';

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private apiUrl = `${environment.apiUrl}/employees`;
  private apiV2Url = `${environment.apiUrl}/api/employees`;

  constructor(private http: HttpClient) { }

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.apiUrl}`);
  }

  getEmployeeById(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${this.apiUrl}/${id}`);
  }

  createEmployee(employee: Employee): Observable<Employee> {
    const headers = this.getHeaders();
    return this.http.post<Employee>(`${this.apiUrl}`, employee.user, { headers });
  }

  updateEmployee(id: number, employee: Employee): Observable<Employee> {
    const headers = this.getHeaders();
    return this.http.put<Employee>(`${this.apiUrl}/${id}`, employee, { headers });
  }

  deleteEmployee(id: number): Observable<void> {
    const headers = this.getHeaders();
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers });
  }

  // New API v2 methods for biometric system integration
  createEmployeeV2(request: EmployeeCreateRequest): Observable<EmployeeModel> {
    return this.http.post<ApiResponse<EmployeeModel>>(`${this.apiV2Url}`, request).pipe(
      map(response => response.data)
    );
  }

  getEmployeeByIdV2(id: number): Observable<EmployeeModel> {
    return this.http.get<ApiResponse<EmployeeModel>>(`${this.apiV2Url}/${id}`).pipe(
      map(response => response.data)
    );
  }

  getAllEmployeesV2(): Observable<EmployeeModel[]> {
    return this.http.get<ApiResponse<EmployeeModel[]>>(`${this.apiV2Url}`).pipe(
      map(response => response.data)
    );
  }

  searchEmployees(query: string): Observable<EmployeeModel[]> {
    return this.http.get<EmployeeModel[]>(`${this.apiV2Url}/search`, {
      params: { query }
    });
  }

  private getHeaders(): HttpHeaders {
    const accessToken = localStorage.getItem("authToken");
    return new HttpHeaders({
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    });
  }
}
