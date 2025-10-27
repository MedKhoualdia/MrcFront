// Project Management Models

export interface Client {
  id?: number;
  name: string;
  email: string;
  phoneNumber: string;
  projectCount?: number;
}

export interface ClientCreateRequest {
  name: string;
  email: string;
  phoneNumber: string;
}

export interface ClientResponse {
  data: Client;
  message: string;
  success: boolean;
}

export interface Project {
  id?: number;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  clientName?: string;
  clientId?: number;
  assignedEmployees: ProjectEmployee[];
  payments: any[];
  totalPayments: number;
}

export interface ProjectCreateRequest {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  clientId: number;
  status: ProjectStatus;
}

export interface ProjectResponse {
  data?: Project;
  id?: number;
  name?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  status?: ProjectStatus;
  clientName?: string;
  assignedEmployees?: ProjectEmployee[];
  payments?: any[];
  totalPayments?: number;
  message?: string;
  success?: boolean;
}

export interface ProjectEmployee {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  birthday?: string;
  role: string;
  enabled: boolean;
  phoneNumber?: number | string;
  employeeNumber: string;
  department: string;
  position: string;
  salary?: number;
  profileImageBase64?: string;
  loginProvider?: string;
}

export interface EmployeeAssignmentResponse {
  data: Project;
  message: string;
  success: boolean;
}

export enum ProjectStatus {
  PLANNED = 'PLANNED',
  ONGOING = 'ONGOING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface ProjectListResponse {
  data: Project[];
  message?: string;
  success?: boolean;
}

export interface ClientListResponse {
  data: Client[];
  message?: string;
  success?: boolean;
}