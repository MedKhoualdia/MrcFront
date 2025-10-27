import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MaterialModule } from '../../../material.module';
import { MatNativeDateModule } from '@angular/material/core';
import { Project, Client, ProjectCreateRequest, ProjectStatus } from '../../../models/project.model';
import { ProjectService } from '../../../services/project.service';

export interface ProjectEditDialogData {
  project: Project;
  clients: Client[];
}

@Component({
  selector: 'app-project-edit-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule, MatNativeDateModule],
  templateUrl: './project-edit-dialog.component.html',
  styleUrls: ['./project-edit-dialog.component.scss']
})
export class ProjectEditDialogComponent {
  form: FormGroup;
  statusOptions = Object.values(ProjectStatus);

  constructor(
    private fb: FormBuilder,
    private projectService: ProjectService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<ProjectEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ProjectEditDialogData
  ) {
    const p = data.project;

    // Try to determine initial clientId: use numeric id when available so mat-select binds correctly
    let initialClientId: number | null = null;
    if (p.clientId != null) {
      initialClientId = Number(p.clientId);
    } else if (Array.isArray(this.data.clients) && this.data.clients.length > 0) {
      const pn = p.clientName ?? '';
      const match = this.data.clients.find(c => c && c.name && (c.name === pn || pn.includes(c.name)));
      if (match && match.id != null) {
        initialClientId = Number(match.id);
      }
    }

    const clientValidators = (Array.isArray(this.data.clients) && this.data.clients.length > 0) ? [Validators.required] : [];

  const start = p.startDate ? new Date(p.startDate) : null;
  const end = p.endDate ? new Date(p.endDate) : null;

    this.form = this.fb.group({
      name: [p.name || '', [Validators.required, Validators.minLength(2)]],
      description: [p.description || '', [Validators.required]],
      startDate: [start, Validators.required],
      endDate: [end, Validators.required],
      clientId: [initialClientId, clientValidators],
      status: [p.status || ProjectStatus.PLANNED, Validators.required]
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.markFormGroupTouched(this.form);
      return;
    }

    const values = this.form.value;
    // Serialize date using local date components to avoid timezone shifts (toISOString uses UTC)
    const toApiDate = (d: any) => {
      if (!d) return '';
      if (d instanceof Date) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      }
      // sometimes the control may contain a string already
      return String(d);
    };

    const payload: ProjectCreateRequest = {
      name: values.name,
      description: values.description,
      startDate: toApiDate(values.startDate),
      endDate: toApiDate(values.endDate),
      clientId: Number(values.clientId),
      status: values.status
    };

    const projectId = this.data.project.id!;
    this.projectService.updateProject(projectId, payload).subscribe({
      next: (res) => {
        this.snackBar.open('Project updated', 'Close', { duration: 2500 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        console.error('Error updating project', err);
        this.snackBar.open('Error updating project', 'Close', { duration: 3500 });
      }
    });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }
}
