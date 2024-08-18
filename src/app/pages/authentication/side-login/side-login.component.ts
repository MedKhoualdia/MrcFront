import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { MaterialModule } from '../../../material.module';
import {CoreService} from "../../../services/core.service";
import {CommonModule} from "@angular/common";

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
      this.authService.login(this.form.value).subscribe({
        next: (response: any) => {
          localStorage.setItem('authToken', response.token);
          this.router.navigate(['/dashboards/dashboard1']);
        },
        error: (error) => {
          console.error('Login failed', error);
          alert('Login failed. Please check your credentials.');
        }
      });
    }
  }
}
