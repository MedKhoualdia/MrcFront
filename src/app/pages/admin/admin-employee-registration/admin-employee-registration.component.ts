import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../material.module';
import { AuthService } from '../../../services/auth.service';
import { RegisterEmployeeRequest, UserRole, BackendUser } from '../../../models';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-admin-employee-registration',
  standalone: true,
  imports: [CommonModule, MaterialModule, ReactiveFormsModule],
  templateUrl: './admin-employee-registration.component.html',
  styleUrls: ['./admin-employee-registration.component.scss']
})
export class AdminEmployeeRegistrationComponent implements OnInit {
  employeeForm!: FormGroup;
  isLoading = false;
  selectedProfileImage: File | null = null;
  imagePreview: string | null = null;
  isEditMode = false;
  employeeId: number | null = null;
  currentEmployee: BackendUser | null = null;
  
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
    { value: UserRole.EMPLOYEE, label: 'Employee' },
    { value: UserRole.HR_MANAGER, label: 'HR Manager' },
    { value: UserRole.ADMIN, label: 'Administrator' }
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Check if user is admin
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/']);
      return;
    }
    
    // Check if this is edit mode
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.employeeId = parseInt(id, 10);
        this.loadEmployeeData();
      } else {
        this.isEditMode = false;
        this.initializeForm();
      }
    });
  }

  initializeForm(): void {
    const passwordValidators = this.isEditMode ? [] : [Validators.required, Validators.minLength(8)];
    const confirmPasswordValidators = this.isEditMode ? [] : [Validators.required];

    this.employeeForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', passwordValidators],
      confirmPassword: ['', confirmPasswordValidators],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{8,15}$/)]],
      role: [UserRole.EMPLOYEE, Validators.required],
      department: ['', Validators.required],
      position: ['', Validators.required],
      salary: [0, [Validators.required, Validators.min(0)]],
      enabled: [true]
    }, { validators: this.isEditMode ? null : this.passwordMatchValidator });
  }

  loadEmployeeData(): void {
    if (!this.employeeId) return;

    this.isLoading = true;
    console.log('Loading employee data for ID:', this.employeeId);
    
    this.authService.getUserById(this.employeeId).subscribe({
      next: (employee) => {
        console.log('Employee data received:', employee);
        this.currentEmployee = employee;
        this.populateForm(employee);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading employee:', error);
        this.showError('Failed to load employee data');
        this.router.navigate(['/admin/employee-management']);
        this.isLoading = false;
      }
    });
  }

  populateForm(employee: BackendUser): void {
    console.log('Populating form with employee data:', employee);
    this.initializeForm();
    
    const formData = {
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      phoneNumber: employee.phoneNumber.toString(),
      role: employee.role,
      department: employee.department || '',
      position: employee.position || '',
      salary: employee.salary || 0,
      enabled: employee.enabled
    };
    
    console.log('Form data being set:', formData);
    this.employeeForm.patchValue(formData);
    
    console.log('Form values after patch:', this.employeeForm.value);

    // Profile image is not editable in edit mode
    // It will be displayed separately in the template
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    
    if (confirmPassword?.errors?.['passwordMismatch']) {
      delete confirmPassword.errors['passwordMismatch'];
      if (Object.keys(confirmPassword.errors).length === 0) {
        confirmPassword.setErrors(null);
      }
    }
    
    return null;
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.snackBar.open('Please select a valid image file', 'Close', { duration: 3000 });
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.snackBar.open('File size must be less than 5MB', 'Close', { duration: 3000 });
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

  onSubmit(): void {
    if (this.employeeForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;
    const formValue = this.employeeForm.value;

    if (this.isEditMode && this.employeeId) {
      // Update existing employee
      const updateData = {
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        email: formValue.email,
        phoneNumber: parseInt(formValue.phoneNumber, 10),
        role: formValue.role,
        department: formValue.department,
        position: formValue.position,
        salary: formValue.salary,
        enabled: formValue.enabled
      };

      // Add password only if provided
      if (formValue.password && formValue.password.trim()) {
        (updateData as any).password = formValue.password;
      }

      this.authService.updateUser(this.employeeId, updateData).subscribe({
        next: (response) => {
          this.showSuccess(`Employee ${formValue.firstName} ${formValue.lastName} updated successfully!`);
          this.isLoading = false;
          
          setTimeout(() => {
            this.router.navigate(['/admin/employee-management']);
          }, 2000);
        },
        error: (error) => {
          console.error('Update error:', error);
          const errorMessage = error.error?.message || 'Failed to update employee. Please try again.';
          this.showError(errorMessage);
          this.isLoading = false;
        }
      });
    } else {
      // Create new employee
      const employeeData: RegisterEmployeeRequest = {
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        email: formValue.email,
        password: formValue.password,
        phoneNumber: formValue.phoneNumber,
        role: formValue.role,
        department: formValue.department,
        position: formValue.position,
        salary: formValue.salary,
        enabled: formValue.enabled,
        profileImage: this.selectedProfileImage || undefined
      };

      this.authService.registerEmployee(employeeData).subscribe({
        next: (response) => {
          this.showSuccess(`Employee ${formValue.firstName} ${formValue.lastName} registered successfully!`);
          this.isLoading = false;
          
          setTimeout(() => {
            this.router.navigate(['/admin/employee-management']);
          }, 2000);
        },
        error: (error) => {
          console.error('Registration error:', error);
          const errorMessage = error.error?.message || 'Failed to register employee. Please try again.';
          this.showError(errorMessage);
          this.isLoading = false;
        }
      });
    }
  }

  resetForm(): void {
    this.employeeForm.reset();
    this.selectedProfileImage = null;
    this.imagePreview = null;
    this.initializeForm();
  }

  debugToken(): void {
    this.authService.debugTokenStatus();
    
    // Also test a backend call
    this.showInfo('Check browser console for token debug info. Testing backend call...');
    this.authService.getAllUsers().subscribe({
      next: (users) => {
        this.showSuccess(`Backend call successful! Found ${users.length} users.`);
      },
      error: (error) => {
        this.showError(`Backend call failed: ${error.status} - ${error.message}`);
        console.error('Backend error:', error);
      }
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.employeeForm.controls).forEach(key => {
      const control = this.employeeForm.get(key);
      control?.markAsTouched();
    });
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 7000,
      panelClass: ['error-snackbar']
    });
  }

  private showInfo(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['info-snackbar']
    });
  }

  getProfileImageSrc(): string {
    if (!this.currentEmployee) return '';
    
    if (this.currentEmployee.profileImageBase64) {
      // Check if it already has data:image prefix
      if (this.currentEmployee.profileImageBase64.startsWith('data:image')) {
        return this.currentEmployee.profileImageBase64;
      }
      // If not, add the prefix (assuming it's jpeg, you might need to adjust this)
      return `data:image/jpeg;base64,${this.currentEmployee.profileImageBase64}`;
    }
    
    if (this.currentEmployee.profileImage) {
      return this.currentEmployee.profileImage;
    }
    
    return '';
  }

  // Getters for template
  get firstName() { return this.employeeForm.get('firstName'); }
  get lastName() { return this.employeeForm.get('lastName'); }
  get email() { return this.employeeForm.get('email'); }
  get phoneNumber() { return this.employeeForm.get('phoneNumber'); }
  get role() { return this.employeeForm.get('role'); }
  get department() { return this.employeeForm.get('department'); }
  get position() { return this.employeeForm.get('position'); }
  get salary() { return this.employeeForm.get('salary'); }
  get enabled() { return this.employeeForm.get('enabled'); }
  get password() { return this.employeeForm.get('password'); }
  get confirmPassword() { return this.employeeForm.get('confirmPassword'); }
}