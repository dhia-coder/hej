import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PFEService, PFESubject } from '../../../services/pfe.service';

@Component({
  selector: 'app-pfe-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './pfe-detail.component.html',
  styleUrls: ['./pfe-detail.component.scss']
})
export class PFEDetailComponent implements OnInit {
  subject?: PFESubject;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private pfeService: PFEService
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      const subjectId = +params['id'];
      if (subjectId) {
        this.loadSubject(subjectId);
      }
    });
  }

  loadSubject(id: number) {
    this.loading = true;
    this.pfeService.getSubjectById(id).subscribe({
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
}
