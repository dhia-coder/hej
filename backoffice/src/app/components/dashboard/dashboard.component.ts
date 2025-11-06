import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';
import { Course } from '../../models/course.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  recentCourses: Course[] = [];
  currentDate = new Date();
  stats = {
    totalCourses: 0,
    publishedCourses: 0,
    totalStudents: 0,
    totalRevenue: 0
  };

  constructor(
    private authService: AuthService,
    private courseService: CourseService
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.loadDashboardData();
    });
  }

  loadDashboardData() {
    if (this.currentUser && (this.currentUser.roles.includes('TEACHER') || this.currentUser.roles.includes('ADMIN'))) {
      this.courseService.getMyCourses().subscribe(courses => {
        this.recentCourses = courses.slice(0, 3);
        this.stats.totalCourses = courses.length;
        this.stats.publishedCourses = courses.filter(c => c.status === 'PUBLISHED').length;
      });
    } else if (this.currentUser && this.currentUser.roles.includes('CONSULTANT')) {
      this.courseService.getAllCourses().subscribe(courses => {
        this.recentCourses = courses.slice(0, 3);
        this.stats.totalCourses = courses.length;
        this.stats.publishedCourses = courses.filter(c => c.status === 'PUBLISHED').length;
      });
    }
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }

  getRoleDisplayName(): string {
    if (!this.currentUser?.roles.length) return '';
    const role = this.currentUser.roles[0];
    switch (role) {
      case 'ADMIN': return 'Administrator';
      case 'TEACHER': return 'Teacher';
      case 'CONSULTANT': return 'Consultant';
      case 'ETUDIANT': return 'Student';
      default: return role;
    }
  }
}
