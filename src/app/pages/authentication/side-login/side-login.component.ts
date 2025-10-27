import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { MaterialModule } from '../../../material.module';
import {CoreService} from "../../../services/core.service";
import {CommonModule} from "@angular/common";
import { UserRole } from 'src/app/models';

@Component({
  selector: 'app-side-login',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, MaterialModule, RouterLink,CommonModule],
  templateUrl: './side-login.component.html',
})
export class AppSideLoginComponent {

  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(8)]),
  });
  options: any;
  constructor(private authService: AuthService, private router: Router,private settings: CoreService) {
    this.options = this.settings.getOptions();
  }

  get f() {
    return this.form.controls;
  }

  submit() {
    if (this.form.valid) {
      const loginData = {
        email: this.form.value.email!,
        password: this.form.value.password!
      };
      
      this.authService.login(loginData).subscribe({
        next: (response) => {
          // Redirect based on user role
          switch (response.role) {
            case 'ADMIN':
              this.router.navigate(['/admin/dashboard']);
              break;
            case 'HR_MANAGER':
              this.router.navigate(['/hr/dashboard']);
              break;
            case 'EMPLOYEE':
              this.router.navigate(['/employee/dashboard']);
              break;
            default:
              this.router.navigate(['/dashboards/dashboard1']);
          }
        },
        error: (error) => {
          console.error('Login failed', error);
          alert('Login failed. Please check your credentials.');
        }
      });
    }
  }
}
