export interface PresenceLog {
  id?: number;
  employeeId: number;
  checkInTime?: Date;
  checkOutTime?: Date;
  date?: Date;
  status: 'CHECKED_IN' | 'CHECKED_OUT' | 'ABSENT' | 'ON_LEAVE';
  workDuration?: number; // in minutes
  location?: string;
  notes?: string;
}

export interface PresenceCheckInRequest {
  employeeId: number;
  location?: string;
  notes?: string;
}

export interface PresenceCheckOutRequest {
  employeeId: number;
  notes?: string;
}

export interface PresenceStatus {
  employeeId: number;
  currentStatus: 'CHECKED_IN' | 'CHECKED_OUT' | 'ABSENT';
  lastCheckIn?: Date;
  lastCheckOut?: Date;
  totalHoursToday: number;
  isCurrentlyPresent: boolean;
}

// Face Recognition Presence System Models
export interface PresenceScanRequest {
  image: string;
  employeeId: string;
  deviceId?: string;
  location?: string;
  ipAddress?: string;
}

export interface PresenceScanResponse {
  success: boolean;
  verified: boolean;
  message: string;
  logType: 'CHECK_IN' | 'CHECK_OUT';
  employeeNumber: string;
  employeeName: string;
  timestamp: string;
  confidence: number;
  presenceLogId: number;
}

export interface PresenceStatusResponse {
  success: boolean;
  employeeNumber: string;
  employeeName: string;
  isCheckedIn: boolean;
  lastCheckInTime: string | null;
  lastCheckOutTime: string | null;
  totalLogsToday: number;
  hasFaceRegistered: boolean;
}

export interface PresenceErrorResponse {
  success: false;
  verified: false;
  error?: string;
  message?: string;
  confidence?: number;
  details?: string;
}

// HR Presence Management Models
export interface PresenceLogDetail {
  id: number;
  employeeId: string;
  employeeName: string;
  department: string;
  logType: 'CHECK_IN' | 'CHECK_OUT';
  timestamp: string;
  confidence: number;
  verified: boolean;
  verificationMethod: 'FACE_RECOGNITION' | 'MANUAL' | 'CARD';
  deviceId?: string;
  location?: string;
  ipAddress?: string;
}

export interface AllPresenceLogsResponse {
  success: boolean;
  logs: PresenceLogDetail[];
  totalLogs: number;
  totalCheckIns: number;
  totalCheckOuts: number;
  uniqueEmployees: number;
  period: string;
  startDate: string;
  endDate: string;
  filters: {
    employeeId: string;
    department: string;
  };
}

export interface EmployeePresenceLogsResponse {
  success: boolean;
  employeeNumber: string;
  employeeName: string;
  department: string;
  logs: PresenceLogDetail[];
  totalLogs: number;
  totalHours: number;
  period: string;
  startDate: string;
  endDate: string;
}

export interface DepartmentStats {
  totalLogs: number;
  checkIns: number;
  checkOuts: number;
  uniqueEmployees: number;
}

export interface DepartmentSummaryResponse {
  success: boolean;
  departmentStats: { [department: string]: DepartmentStats };
  totalDepartments: number;
  period: string;
  startDate: string;
  endDate: string;
}

export interface PresenceStatistics {
  employeeId: number;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  totalHours: number;
  averageHoursPerDay: number;
  lateCheckIns: number;
  earlyCheckOuts: number;
}
