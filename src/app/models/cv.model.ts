import { Employee } from './employee.model';

export interface RecruitmentCV {
  id?: number;
  fileName: string;
  candidateName: string;
  email: string;
  extractedText?: string;
  uploadDate?: Date | string;
  lastUpdated?: Date | string;
  aiSimilarityScore?: number;
  relevanceScore?: number;
  matchedSkills?: string[] | null;
  highlights?: string[] | null;
  status?: string;
  phoneNumber?: string;
}

export interface EmployeeCV {
  cvId?: number;
  employeeId?: number;
  employeeNumber?: string;
  employeeName?: string;
  email?: string;
  department?: string;
  position?: string;
  fileName: string;
  fileSize?: number;
  contentType?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'UNDER_REVIEW';
  uploadDate?: Date | string;
  lastUpdated?: Date | string;
  downloadLink?: string;
  hasPdfData?: boolean;
  extractedText?: string;
  relevanceScore?: number;
  employee?: Employee;
  skills?: string[];
}

export interface JobDescription {
  title: string;
  description: string;
  requiredSkills: string;
  experienceLevel: string;
  fullDescription?: string;
  department?: string;
  location?: string;
  employmentType?: string;
}

export interface CVSearchResult {
  cv: RecruitmentCV | EmployeeCV;
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
}

export interface CVUploadRequest {
  employeeId: number;
  replaceExisting: boolean;
}

export interface CVStatistics {
  employeeId: number;
  employeeName: string;
  cvFileName: string;
  totalSkillsFound: number;
  topSkills: string[];
  hasActiveBiometricProfile: boolean;
  totalPresenceLogs: number;
  uploadDate: Date;
  status: string;
  relevanceScore: number;
}
