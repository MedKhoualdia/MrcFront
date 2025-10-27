import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, throwError, map } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { User, UserRole, LoginRequest, LoginResponse, RegisterEmployeeRequest, BackendUser, ApiResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Load user from localStorage on service initialization
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      this.currentUserSubject.next(JSON.parse(savedUser));
    }
  }

  login(loginData: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/user/auth`, loginData)
      .pipe(
        tap(response => {
          // Create user object from response
          const user: User = {
            email: response.email,
            role: response.role,
            isActive: true
          };
          
          // Store user and token with timestamp
          localStorage.setItem('token', response.token);
          localStorage.setItem('tokenTimestamp', Date.now().toString());
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.currentUserSubject.next(user);
        })
      );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('tokenTimestamp');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.router.navigate(['/authentication/login']);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Decode JWT token (without using external libraries)
  private decodeToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      const decodedPayload = atob(payload);
      return JSON.parse(decodedPayload);
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  // Check if JWT token is expired
  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;

    const decoded = this.decodeToken(token);
    if (!decoded || !decoded.exp) {
      return true;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    const user = this.getCurrentUser();
    
    if (!token || !user) {
      return false;
    }

    // Check if JWT token is expired
    if (this.isTokenExpired()) {
      console.log('JWT token expired');
      this.logout();
      return false;
    }

    return true;
  }

  hasRole(role: UserRole): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  hasAnyRole(roles: UserRole[]): boolean {
    const user = this.getCurrentUser();
    return user ? roles.includes(user.role) : false;
  }

  isAdmin(): boolean {
    return this.hasRole(UserRole.ADMIN);
  }

  isHR(): boolean {
    return this.hasRole(UserRole.HR_MANAGER);
  }

  isEmployee(): boolean {
    return this.hasRole(UserRole.EMPLOYEE);
  }

  canAccessHR(): boolean {
    return this.hasAnyRole([UserRole.ADMIN, UserRole.HR_MANAGER]);
  }

  canAccessAdmin(): boolean {
    return this.isAdmin();
  }

  // Admin functionality to register employees
  registerEmployee(employeeData: RegisterEmployeeRequest): Observable<any> {
    const formData = new FormData();
    
    // Append all the required parameters
    formData.append('firstName', employeeData.firstName);
    formData.append('lastName', employeeData.lastName);
    formData.append('email', employeeData.email);
    formData.append('password', employeeData.password);
    formData.append('phoneNumber', employeeData.phoneNumber);
    formData.append('role', employeeData.role);
    formData.append('department', employeeData.department);
    formData.append('position', employeeData.position);
    formData.append('salary', employeeData.salary.toString());
    formData.append('enabled', employeeData.enabled.toString());
    
    // Append profile image if provided
    if (employeeData.profileImage) {
      formData.append('profileImage', employeeData.profileImage);
    }

    return this.http.post(`${this.apiUrl}/admin/addUserWithImage`, formData);
  }

  // Get all users (Admin only)
  getAllUsers(): Observable<BackendUser[]> {
    return this.http.get<ApiResponse<BackendUser[]>>(`${this.apiUrl}/admin/getAllUsers`).pipe(
      // some endpoints return { data: [...] } while some may return array directly
      // normalize to return BackendUser[]
      map((response: any) => response?.data ?? response ?? [])
    );
  }

  // Get user by ID (Admin only)
  getUserById(userId: number): Observable<BackendUser> {
    return this.http.get<ApiResponse<BackendUser>>(`${this.apiUrl}/admin/getUserById/${userId}`)
      .pipe(
        map(response => response.data)
      );
  }

  // Get currently authenticated user's profile
  getMe(): Observable<BackendUser> {
    return this.http.get<any>(`${this.apiUrl}/user/me`).pipe(
      map((res: any) => res?.data ?? res)
    );
  }

  // Update user (Admin only)
  updateUser(userId: number, userData: Partial<BackendUser>): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/admin/updateUser/${userId}`, userData);
  }

  // Delete user (Admin only)
  deleteUser(userId: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/admin/deleteUser/${userId}`);
  }

  // Update user role (Admin only) - Legacy method
  updateUserRole(userId: number, role: UserRole): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/admin/users/${userId}/role`, { role });
  }

  // Deactivate user (Admin only)
  deactivateUser(userId: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/admin/users/${userId}/deactivate`, {});
  }

  // Token refresh (if your backend supports it)
  refreshToken(): Observable<LoginResponse> {
    const currentToken = this.getToken();
    if (!currentToken) {
      throw new Error('No token available for refresh');
    }

    return this.http.post<LoginResponse>(`${this.apiUrl}/user/refresh-token`, { 
      token: currentToken 
    }).pipe(
      tap(response => {
        // Update stored token
        localStorage.setItem('token', response.token);
        localStorage.setItem('tokenTimestamp', Date.now().toString());
      })
    );
  }

  // Force token validation by making a test request
  validateToken(): Observable<boolean> {
    return this.http.get<any>(`${this.apiUrl}/user/validate-token`).pipe(
      tap(() => {
        console.log('Token is valid');
      }),
      catchError((error: any) => {
        console.log('Token validation failed:', error);
        if (error.status === 401) {
          this.logout();
        }
        return throwError(() => error);
      })
    );
  }

  // Debug method to check token status
  debugTokenStatus(): void {
    const token = this.getToken();
    const user = this.getCurrentUser();
    const timestamp = localStorage.getItem('tokenTimestamp');
    
    console.log('=== TOKEN DEBUG INFO ===');
    console.log('Token exists:', !!token);
    console.log('Token preview:', token ? token.substring(0, 50) + '...' : 'null');
    console.log('User exists:', !!user);
    console.log('User:', user);
    console.log('Token timestamp:', timestamp);
    console.log('Token expired (JWT):', this.isTokenExpired());
    console.log('Is authenticated:', this.isAuthenticated());
    
    if (token) {
      const decoded = this.decodeToken(token);
      console.log('Decoded token:', decoded);
      if (decoded?.exp) {
        const expDate = new Date(decoded.exp * 1000);
        console.log('Token expires at:', expDate.toISOString());
        console.log('Current time:', new Date().toISOString());
      }
    }
    console.log('========================');
  }
}
