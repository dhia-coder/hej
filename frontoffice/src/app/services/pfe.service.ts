import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PFESubject {
  id?: number;
  title: string;
  description: string;
  requirements: string;
  createdById: number;
  createdByName: string;
  createdByRole: string;
  status: 'OPEN' | 'ASSIGNED' | 'COMPLETED';
  createdAt: string;
  updatedAt: string;
  applicationCount: number;
  pendingApplications: number;
  acceptedApplications: number;
  hasEvaluation: boolean;
  evaluationGrade?: number;
}

export interface Application {
  id: number;
  studentId: number;
  studentName: string;
  studentEmail: string;
  subjectId: number;
  subjectTitle: string;
  subjectCreatedBy: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  motivation: string;
  appliedAt: string;
  reviewedAt?: string;
  reviewedById?: number;
  reviewedByName?: string;
  reviewComment?: string;
  workflowStep: 'APPLICATION_REVIEW' | 'PROJECT_UPLOAD' | 'PROJECT_REVIEW' | 'REPORT_UPLOAD' | 'REPORT_REVIEW' | 'JURY_SCHEDULING' | 'COMPLETED';
  projectReviewComment?: string;
  projectReviewedAt?: string;
  reportReviewComment?: string;
  reportReviewedAt?: string;
  juryDate?: string;
  juryLocation?: string;
}

export interface CreateApplicationRequest {
  motivation: string;
}

@Injectable({
  providedIn: 'root'
})
export class PFEService {
  private apiUrl = 'http://localhost:8090/api/pfe';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  // Student operations
  getOpenSubjects(): Observable<PFESubject[]> {
    return this.http.get<PFESubject[]>(`${this.apiUrl}/subjects/open`, { headers: this.getHeaders() });
  }

  getSubjectById(id: number): Observable<PFESubject> {
    return this.http.get<PFESubject>(`${this.apiUrl}/subjects/${id}`, { headers: this.getHeaders() });
  }

  searchSubjects(query: string): Observable<PFESubject[]> {
    return this.http.get<PFESubject[]>(`${this.apiUrl}/subjects/search?q=${encodeURIComponent(query)}`, { headers: this.getHeaders() });
  }

  applyToSubject(subjectId: number, application: CreateApplicationRequest): Observable<Application> {
    return this.http.post<Application>(`${this.apiUrl}/subjects/${subjectId}/apply`, application, { headers: this.getHeaders() });
  }

  getMyApplications(): Observable<Application[]> {
    console.log('Making API call to get my applications');
    console.log('API URL:', `${this.apiUrl}/applications/my`);
    const token = localStorage.getItem('token');
    console.log('Token exists:', !!token);
    console.log('Token preview:', token ? token.substring(0, 50) + '...' : 'No token');
    console.log('Headers:', this.getHeaders());
    return this.http.get<Application[]>(`${this.apiUrl}/applications/my`, { headers: this.getHeaders() });
  }

  getApplicationById(applicationId: number): Observable<Application> {
    return this.http.get<Application>(`${this.apiUrl}/applications/${applicationId}`, { headers: this.getHeaders() });
  }
}
