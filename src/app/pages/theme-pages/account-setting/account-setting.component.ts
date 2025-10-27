import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTabsModule } from '@angular/material/tabs';
import { TablerIconsModule } from 'angular-tabler-icons';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-account-setting',
  standalone: true,
  imports: [MatCardModule, MatIconModule, TablerIconsModule, MatTabsModule, MatFormFieldModule, MatSlideToggleModule, MatSelectModule, MatInputModule, MatButtonModule], 
  templateUrl: './account-setting.component.html',
})
export class AppAccountSettingComponent {
  me: any = null;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.getMe().subscribe({
      next: (u) => this.me = u ?? null,
      error: (err) => console.error('Failed to load /user/me', err)
    });
  }

  getProfileImageUrl(profileImage?: string, profileImageBase64?: string): string {
    const img = profileImage || profileImageBase64;
    if (!img) return '/assets/images/profile/user-1.jpg';
    const s = String(img || '');
    if (s.startsWith('data:image')) return s;
    if (s.startsWith('/9j/') || s.startsWith('iVBORw0KGgo')) return `data:image/jpeg;base64,${s}`;
    return s;
  }
} 
