export enum UserRole {
  ADMIN = 'ADMIN',
  HR_MANAGER = 'HR_MANAGER',
  EMPLOYEE = 'EMPLOYEE'
}

export interface User {
  id?: number;
  email: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  employeeId?: string;
  isActive?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  messageResponse: string | null;
  role: UserRole;
  email: string;
}

export interface RegisterEmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber: string;
  role: UserRole;
  department: string;
  position: string;
  salary: number;
  enabled: boolean;
  profileImage?: File;
}

export interface BackendUser {
  userId: number;
  firstName: string;
  lastName: string;
  birthday?: string;
  email: string;
  password?: string;
  role: string;
  enabled: boolean;
  resetToken?: number;
  profileImage?: string;
  profileImageBase64?: string;
  phoneNumber: number;
  employeeNumber?: string;
  department?: string;
  position?: string;
  salary?: number;
  loginProvider?: string;
  projects?: any[];
  authorities?: any;
  username?: string;
  accountNonExpired?: boolean;
  credentialsNonExpired?: boolean;
  accountNonLocked?: boolean;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
}