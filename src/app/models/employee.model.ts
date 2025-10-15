export interface Employee {
  id?: number;
  employeeId?: string;
  firstName: string;
  lastName: string;
  email: string;
  employeeNumber?: string;
  department: string;
  phoneNumber?: string;
  position?: string;
  hireDate?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EmployeeCreateRequest {
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  phoneNumber?: string;
  position?: string;
}
