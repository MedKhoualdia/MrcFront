import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MaterialModule } from '../../../../material.module';
import { EmployeeCV, RecruitmentCV } from '../../../../models';

@Component({
  selector: 'app-cv-detail-dialog',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  templateUrl: './cv-detail-dialog.component.html',
  styleUrls: ['./cv-detail-dialog.component.scss']
})
export class CVDetailDialogComponent {
  cv: EmployeeCV | RecruitmentCV;
  mode: 'employee' | 'recruitment';

  constructor(
    public dialogRef: MatDialogRef<CVDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.cv = data.cv;
    this.mode = data.mode;
  }

  get isEmployeeCV(): boolean {
    return this.mode === 'employee';
  }

  get employeeCV(): EmployeeCV | undefined {
    return this.isEmployeeCV ? this.cv as EmployeeCV : undefined;
  }

  get recruitmentCV(): RecruitmentCV | undefined {
    return !this.isEmployeeCV ? this.cv as RecruitmentCV : undefined;
  }

  extractSkills(text: string): string[] {
    const commonSkills = [
      'Java', 'Python', 'JavaScript', 'TypeScript', 'Angular', 'React', 'Vue.js',
      'Node.js', 'Express', 'Spring Boot', 'Django', 'Flask', 'SQL', 'MongoDB',
      'PostgreSQL', 'MySQL', 'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes',
      'Git', 'CI/CD', 'Agile', 'Scrum', 'REST API', 'GraphQL', 'Microservices',
      'TDD', 'Machine Learning', 'AI', 'Data Science', 'DevOps'
    ];
    return commonSkills.filter(skill => 
      text.toLowerCase().includes(skill.toLowerCase())
    );
  }

  close(): void {
    this.dialogRef.close();
  }
}
