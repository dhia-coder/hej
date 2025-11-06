import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  isEditing = false;
  editForm = {
    firstName: '',
    lastName: '',
    email: ''
  };

  constructor(
    private authService: AuthService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
      if (user) {
        this.editForm = {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email
        };
      }
    });

    // Redirect if not authenticated
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
    }
  }

  startEditing(): void {
    this.isEditing = true;
  }

  cancelEditing(): void {
    this.isEditing = false;
    if (this.user) {
      this.editForm = {
        firstName: this.user.firstName,
        lastName: this.user.lastName,
        email: this.user.email
      };
    }
  }

  saveProfile(): void {
    // TODO: Implement profile update API call
    console.log('Saving profile:', this.editForm);
    
    // For now, just update the local user object
    if (this.user) {
      this.user.firstName = this.editForm.firstName;
      this.user.lastName = this.editForm.lastName;
      this.user.email = this.editForm.email;
      
      // Update localStorage
      localStorage.setItem('user', JSON.stringify(this.user));
    }
    
    this.isEditing = false;
    alert('Profile updated successfully!');
  }

  logout(): void {
    this.authService.explicitLogout();
  }

  getRoleDisplayName(role: string): string {
    switch (role) {
      case 'ROLE_STUDENT':
        return 'Student';
      case 'ROLE_TEACHER':
        return 'Teacher';
      case 'ROLE_ADMIN':
        return 'Administrator';
      case 'ROLE_CONSULTANT':
        return 'Consultant';
      default:
        return role.replace('ROLE_', '');
    }
  }

  getJoinDate(): string {
    if (this.user?.createdAt) {
      return new Date(this.user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
    return 'Unknown';
  }
}
