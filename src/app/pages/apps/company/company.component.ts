import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MaterialModule } from '../../../material.module';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { CompanyService } from '../../../services/company.service';
import { Company } from './company';
import Swal from 'sweetalert2';  // Import SweetAlert

@Component({
  selector: 'app-company',
  standalone: true,
  imports: [
    MaterialModule,
    TablerIconsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatIconModule,
    ReactiveFormsModule,
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './company.component.html',
})
export class CompanyComponent implements OnInit {
  form: FormGroup;
  logoPreview: string | null = null;
  selectedFile: File | null = null;
  isNewCompany: boolean = false;  // Flag to determine if we're creating a new company

  constructor(
    private fb: FormBuilder,
    private companyService: CompanyService
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', Validators.required],
      description: ['', Validators.maxLength(30)],
      website: [''],
      logo: [null],
    });
  }

  ngOnInit(): void {
    this.checkCompanyExists();
  }

  checkCompanyExists(): void {
    this.companyService.companyExists().subscribe(
      (exists: boolean) => {
        if (!exists) {
          Swal.fire({
            title: 'No Company Found',
            text: 'You need to create a company first to take advantage of our features.',
            icon: 'warning',
            confirmButtonText: 'Create Now'
          }).then((result) => {
            if (result.isConfirmed) {
              this.isNewCompany = true;  // Set the flag to true
              this.form.reset();  // Clear the form for new company creation
            }
          });
        } else {
          this.isNewCompany = false;
          this.loadCompanyDetails();
        }
      },
      (error: any) => {
        console.error('Error checking company existence', error);
      }
    );
  }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.selectedFile = file;

      // For preview purposes
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        this.logoPreview = reader.result as string;
      };
    }
  }

  loadCompanyDetails(): void {
    this.companyService.getCompanyByLoggedInHr().subscribe(
      (company: Company) => {
        this.logoPreview = `data:image/jpeg;base64,${company.logo}`;
        this.form.patchValue({
          name: company.name,
          email: company.email,
          description: company.description,
          phoneNumber: company.phoneNumber,
          website: company.website,
          logo: company.logo,  // Set to base64 string for display only
        });
      },
      (error: any) => {
        console.error('Error loading company details', error);
      }
    );
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.isNewCompany ? this.createCompany() : this.updateCompany();
    } else {
      console.log('Form is invalid');
    }
  }

  createCompany(): void {
    const companyData = this.form.value;
    const formData = new FormData();
    formData.append('company', new Blob([JSON.stringify(companyData)], { type: 'application/json' }));

    // Append the file if it exists
    if (this.selectedFile) {
      formData.append('file', this.selectedFile);
    }

    this.companyService.createCompany(formData).subscribe(
      (response) => {
        console.log('Company created successfully:', response);
        Swal.fire('Success', 'Company created successfully!', 'success');
        this.isNewCompany = false;  // Reset the flag
        this.loadCompanyDetails();  // Reload the details to update the form
      },
      (error: any) => {
        console.error('Error creating company', error);
      }
    );
  }

  updateCompany(): void {
    const companyData = this.form.value;
    const formData = new FormData();
    formData.append('company', new Blob([JSON.stringify(companyData)], { type: 'application/json' }));

    // Append the file if it exists
    if (this.selectedFile) {
      formData.append('file', this.selectedFile);
    }

    this.companyService.updateCompany(formData).subscribe(
      (response) => {
        console.log('Company updated successfully:', response);
      },
      (error: any) => {
        console.error('Error updating company', error);
      }
    );
  }
}
