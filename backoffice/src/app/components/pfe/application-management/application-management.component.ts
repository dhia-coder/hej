import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PFEService, Application, ReviewApplicationRequest } from '../../../services/pfe.service';

@Component({
  selector: 'app-application-management',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './application-management.component.html',
  styleUrls: ['./application-management.component.scss']
})
export class ApplicationManagementComponent implements OnInit {
  applications: Application[] = [];
  subjectId?: number;
  subjectTitle = '';
  loading = false;
  reviewingApplicationId: number | null = null;
  reviewComment = '';

  // Workflow management properties
  reviewingWorkflowId: number | null = null;
  reviewType: 'project' | 'report' | 'jury' | null = null;
  workflowComment = '';
  juryDate = '';
  juryLocation = '';

  constructor(
    private pfeService: PFEService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.subjectId = +params['id'];
        this.loadApplications();
      }
    });
  }

  loadApplications() {
    if (!this.subjectId) return;

    this.loading = true;
    this.pfeService.getSubjectApplications(this.subjectId).subscribe({
      next: (applications) => {
        this.applications = applications;
        if (applications.length > 0) {
          this.subjectTitle = applications[0].subjectTitle;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading applications:', error);
        this.loading = false;
      }
    });
  }

  reviewApplication(applicationId: number, status: 'ACCEPTED' | 'REJECTED') {
    const request: ReviewApplicationRequest = {
      status: status,
      reviewComment: this.reviewComment
    };

    this.pfeService.reviewApplication(applicationId, request).subscribe({
      next: (updatedApplication) => {
        const index = this.applications.findIndex(app => app.id === applicationId);
        if (index !== -1) {
          this.applications[index] = updatedApplication;
        }
        this.reviewingApplicationId = null;
        this.reviewComment = '';
      },
      error: (error: any) => {
        console.error('Error reviewing application:', error);
        this.reviewingApplicationId = null;
      }
    });
  }

  startReview(applicationId: number) {
    this.reviewingApplicationId = applicationId;
    this.reviewComment = '';
  }

  cancelReview() {
    this.reviewingApplicationId = null;
    this.reviewComment = '';
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'status-pending';
      case 'ACCEPTED': return 'status-accepted';
      case 'REJECTED': return 'status-rejected';
      default: return '';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'PENDING': return 'Pending';
      case 'ACCEPTED': return 'Accepted';
      case 'REJECTED': return 'Rejected';
      default: return status;
    }
  }

  // Workflow management methods
  getWorkflowStepText(step: string): string {
    const stepTexts: { [key: string]: string } = {
      'APPLICATION_REVIEW': 'Application Review',
      'PROJECT_UPLOAD': 'Waiting for Project',
      'PROJECT_REVIEW': 'Project Review Required',
      'REPORT_UPLOAD': 'Waiting for Report',
      'REPORT_REVIEW': 'Report Review Required',
      'JURY_SCHEDULING': 'Jury Scheduling Required',
      'COMPLETED': 'Completed'
    };
    return stepTexts[step] || step;
  }

  startWorkflowReview(applicationId: number, type: 'project' | 'report' | 'jury') {
    this.reviewingWorkflowId = applicationId;
    this.reviewType = type;
    this.workflowComment = '';
    this.juryDate = '';
    this.juryLocation = '';
  }

  cancelWorkflowReview() {
    this.reviewingWorkflowId = null;
    this.reviewType = null;
    this.workflowComment = '';
    this.juryDate = '';
    this.juryLocation = '';
  }

  submitWorkflowReview(applicationId: number, type: 'project' | 'report', approved: boolean) {
    if (type === 'project') {
      this.pfeService.reviewProject(applicationId, {
        approved: approved,
        comment: this.workflowComment
      }).subscribe({
        next: () => {
          this.loadApplications();
          this.cancelWorkflowReview();
        },
        error: (error: any) => {
          console.error('Error reviewing project:', error);
          alert('Error reviewing project. Please try again.');
        }
      });
    } else if (type === 'report') {
      this.pfeService.reviewReport(applicationId, {
        approved: approved,
        comment: this.workflowComment
      }).subscribe({
        next: () => {
          this.loadApplications();
          this.cancelWorkflowReview();
        },
        error: (error: any) => {
          console.error('Error reviewing report:', error);
          alert('Error reviewing report. Please try again.');
        }
      });
    }
  }

  submitJuryScheduling(applicationId: number) {
    if (!this.juryDate || !this.juryLocation) {
      alert('Please fill in both jury date and location.');
      return;
    }

    this.pfeService.scheduleJury(applicationId, {
      juryDate: this.juryDate,
      juryLocation: this.juryLocation,
      comment: this.workflowComment
    }).subscribe({
      next: () => {
        this.loadApplications();
        this.cancelWorkflowReview();
      },
      error: (error: any) => {
        console.error('Error scheduling jury:', error);
        alert('Error scheduling jury. Please try again.');
      }
    });
  }

  isStepCompleted(step: string, currentStep: string): boolean {
    const stepOrder = [
      'APPLICATION_REVIEW',
      'PROJECT_UPLOAD',
      'PROJECT_REVIEW',
      'REPORT_UPLOAD',
      'REPORT_REVIEW',
      'JURY_SCHEDULING',
      'COMPLETED'
    ];
    
    const stepIndex = stepOrder.indexOf(step);
    const currentIndex = stepOrder.indexOf(currentStep);
    
    return stepIndex < currentIndex || (stepIndex === currentIndex && currentStep !== 'APPLICATION_REVIEW');
  }
}
