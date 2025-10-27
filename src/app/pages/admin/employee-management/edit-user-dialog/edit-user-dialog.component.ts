import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BackendUser, UserRole } from 'src/app/models/user.model';
import { CommonModule } from '@angular/common';
import { MaterialModule } from 'src/app/material.module';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-edit-user-dialog',
  templateUrl: './edit-user-dialog.component.html',
  styleUrls: ['./edit-user-dialog.component.scss'],
  standalone: true,
  imports: [CommonModule, MaterialModule, ReactiveFormsModule]
})
export class EditUserDialogComponent {
  editForm: FormGroup;
  selectedProfileImage: File | null = null;
  imagePreview: string | null = null;

  departments = [
    'IT', 'Human Resources', 'Finance', 'Marketing', 'Operations', 
    'Sales', 'Legal', 'Research & Development', 'Customer Service'
  ];
  
  positions = [
    'Software Engineer', 'Senior Software Engineer', 'Tech Lead', 'Project Manager',
    'HR Manager', 'HR Specialist', 'Recruiter', 'Financial Analyst', 
    'Marketing Manager', 'Sales Representative', 'Operations Manager',
    'Customer Service Representative', 'Business Analyst', 'Data Scientist'
  ];
  
  roles = [
    { value: 'EMPLOYEE', label: 'Employee' },
    { value: 'HR_MANAGER', label: 'HR Manager' },
    { value: 'ADMIN', label: 'Administrator' }
  ];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<EditUserDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { user: BackendUser }
  ) {
    this.editForm = this.fb.group({
      firstName: [data.user.firstName, [Validators.required, Validators.minLength(2)]],
      lastName: [data.user.lastName, [Validators.required, Validators.minLength(2)]],
      email: [data.user.email, [Validators.required, Validators.email]],
      phoneNumber: [data.user.phoneNumber, [Validators.required]],
      role: [data.user.role, [Validators.required]],
      department: [data.user.department || '', [Validators.required]],
      position: [data.user.position || '', [Validators.required]],
      salary: [data.user.salary || 0, [Validators.required, Validators.min(0)]],
      enabled: [data.user.enabled],
      employeeNumber: [data.user.employeeNumber || '']
    });

    // Set initial image preview if user has profile image
    if (data.user.profileImage) {
      this.imagePreview = this.getProfileImageUrl(data.user.profileImage);
    }
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        return;
      }
      
      this.selectedProfileImage = file;
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeProfileImage(): void {
    this.selectedProfileImage = null;
    this.imagePreview = null;
  }

  getProfileImageUrl(profileImage?: string): string {
    if (!profileImage) {
      return 'assets/images/profile/user-1.jpg';
    }
    
    // If it's a base64 string, return as data URL
    if (profileImage.startsWith('/9j/') || profileImage.startsWith('iVBORw0KGgo')) {
      return `data:image/jpeg;base64,${profileImage}`;
    }
    
    return profileImage;
  }

  onSave(): void {
    if (this.editForm.valid) {
      const formData = this.editForm.value;
      const result = {
        ...formData,
        userId: this.data.user.userId,
        profileImage: this.selectedProfileImage
      };
      this.dialogRef.close(result);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  // Getters for form validation
  get firstName() { return this.editForm.get('firstName'); }
  get lastName() { return this.editForm.get('lastName'); }
  get email() { return this.editForm.get('email'); }
  get phoneNumber() { return this.editForm.get('phoneNumber'); }
  get role() { return this.editForm.get('role'); }
  get department() { return this.editForm.get('department'); }
  get position() { return this.editForm.get('position'); }
  get salary() { return this.editForm.get('salary'); }
}