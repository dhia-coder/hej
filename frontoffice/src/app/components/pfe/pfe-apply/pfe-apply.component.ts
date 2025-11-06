import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PFEService, PFESubject, CreateApplicationRequest } from '../../../services/pfe.service';

@Component({
  selector: 'app-pfe-apply',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './pfe-apply.component.html',
  styleUrls: ['./pfe-apply.component.scss']
})
export class PFEApplyComponent implements OnInit {
  applicationForm: FormGroup;
  subject?: PFESubject;
  subjectId?: number;
  loading = false;
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private pfeService: PFEService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.applicationForm = this.fb.group({
      motivation: ['', [Validators.required, Validators.minLength(50)]]
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.subjectId = +params['id'];
        this.loadSubject();
      }
    });
  }

  loadSubject() {
    if (!this.subjectId) return;
    
    this.loading = true;
    this.pfeService.getSubjectById(this.subjectId).subscribe({
      next: (subject) => {
        this.subject = subject;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading PFE subject:', error);
        this.loading = false;
        this.router.navigate(['/pfe']);
      }
    });
  }

  onSubmit() {
    if (this.applicationForm.valid && this.subjectId) {
      this.submitting = true;
      const applicationData: CreateApplicationRequest = this.applicationForm.value;

      this.pfeService.applyToSubject(this.subjectId, applicationData).subscribe({
        next: (application) => {
          this.submitting = false;
          this.router.navigate(['/pfe/my-applications']);
        },
        error: (error) => {
          console.error('Error submitting application:', error);
          this.submitting = false;
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched() {
    Object.keys(this.applicationForm.controls).forEach(key => {
      const control = this.applicationForm.get(key);
      control?.markAsTouched();
    });
  }

  cancel() {
    if (this.subjectId) {
      this.router.navigate(['/pfe', this.subjectId]);
    } else {
      this.router.navigate(['/pfe']);
    }
  }

  get motivation() { return this.applicationForm.get('motivation'); }
}
