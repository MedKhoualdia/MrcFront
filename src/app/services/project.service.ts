import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { 
  Project, 
  ProjectCreateRequest, 
  ProjectResponse, 
  EmployeeAssignmentResponse,
  ProjectEmployee,
  ProjectListResponse 
} from '../models/project.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private baseUrl = environment.apiUrl ;

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * Create a new project
   */
  createProject(project: ProjectCreateRequest): Observable<ProjectResponse> {
    return this.http.post<ProjectResponse>(
      `${this.baseUrl}/admin/projects`,
      project,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Get all projects
   */
  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(
      `${this.baseUrl}/admin/projects`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Get project by ID
   */
  getProjectById(id: number): Observable<Project> {
    return this.http.get<Project>(
      `${this.baseUrl}/admin/projects/${id}`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Update project
   */
  updateProject(id: number, project: ProjectCreateRequest): Observable<ProjectResponse> {
    return this.http.put<ProjectResponse>(
      `${this.baseUrl}/admin/projects/${id}`,
      project,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Delete project
   */
  deleteProject(id: number): Observable<any> {
    return this.http.delete(
      `${this.baseUrl}/admin/projects/${id}`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Assign employee to project
   */
  assignEmployeeToProject(projectId: number, employeeId: number): Observable<EmployeeAssignmentResponse> {
    return this.http.post<EmployeeAssignmentResponse>(
      `${this.baseUrl}/admin/projects/${projectId}/employees/${employeeId}`,
      {},
      { headers: this.getHeaders() }
    );
  }

  /**
   * Remove employee from project
   */
  removeEmployeeFromProject(projectId: number, employeeId: number): Observable<EmployeeAssignmentResponse> {
    return this.http.delete<EmployeeAssignmentResponse>(
      `${this.baseUrl}/admin/projects/${projectId}/employees/${employeeId}`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Get available employees for assignment
   */
  getAvailableEmployees(): Observable<ProjectEmployee[]> {
    return this.http.get<ProjectEmployee[]>(
      `${this.baseUrl}/admin/employees`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Get project employees
   */
  getProjectEmployees(projectId: number): Observable<ProjectEmployee[]> {
    return this.http.get<{data: ProjectEmployee[]}>(
      `${this.baseUrl}/admin/projects/${projectId}/employees`,
      { headers: this.getHeaders() }
    ).pipe(
      map((response: {data: ProjectEmployee[]}) => response.data || [])
    );
  }
}