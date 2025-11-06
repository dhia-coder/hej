import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';

export interface LessonProgress {
  id: number;
  completed: boolean;
  completedAt?: string;
  watchedDuration?: number;
  lastAccessedAt: string;
  enrollment: any;
  lesson: any;
}

@Injectable({
  providedIn: 'root'
})
export class LessonProgressService {
  private apiUrl = 'http://localhost:8090/api/lesson-progress';
  private progressSubject = new BehaviorSubject<Map<number, LessonProgress>>(new Map());
  public progress$ = this.progressSubject.asObservable();

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json'
    });
  }

  markLessonAsCompleted(lessonId: number): Observable<LessonProgress> {
    const currentUser = this.authService.getCurrentUser();
    const userId = currentUser?.id || 1;
    return this.http.post<LessonProgress>(`${this.apiUrl}/mark-completed/${lessonId}`, {}, {
      headers: this.getHeaders()
    }).pipe(
      tap((progress) => {
        console.log('Backend response - lesson marked as completed:', progress);
        // Update local progress state immediately
        const currentProgress = new Map(this.progressSubject.value);
        
        // Ensure progress object has completed=true
        const updatedProgress: LessonProgress = {
          ...progress,
          completed: true,
          completedAt: progress.completedAt || new Date().toISOString()
        };
        
        currentProgress.set(lessonId, updatedProgress);
        this.progressSubject.next(currentProgress);
        
        // Also trigger a reload to get all progress updates
        console.log('Updated progress map for lesson:', lessonId, updatedProgress);
      }),
      catchError(error => {
        console.error('Error marking lesson as completed:', error);
        // Return a mock progress object to prevent logout
        return of({
          id: 0,
          completed: false,
          lastAccessedAt: new Date().toISOString(),
          enrollment: null,
          lesson: { id: lessonId }
        } as LessonProgress);
      })
    );
  }

  updateLessonProgress(lessonId: number, watchedDuration: number): Observable<LessonProgress> {
    const currentUser = this.authService.getCurrentUser();
    const userId = currentUser?.id || 1;
    return this.http.put<LessonProgress>(`${this.apiUrl}/update/${lessonId}?userId=${userId}`, {
      watchedDuration: watchedDuration
    }, {
      headers: this.getHeaders()
    }).pipe(
      tap((progress) => {
        // Update local progress state
        const currentProgress = this.progressSubject.value;
        currentProgress.set(lessonId, progress);
        this.progressSubject.next(new Map(currentProgress));
      }),
      catchError(error => {
        console.error('Error updating lesson progress:', error);
        // Return a mock progress object to prevent logout
        return of({
          id: 0,
          completed: false,
          watchedDuration: watchedDuration,
          lastAccessedAt: new Date().toISOString(),
          enrollment: null,
          lesson: { id: lessonId }
        } as LessonProgress);
      })
    );
  }

  getUserLessonProgress(courseId: number): Observable<LessonProgress[]> {
    const currentUser = this.authService.getCurrentUser();
    const userId = currentUser?.id || 1;
    return this.http.get<LessonProgress[]>(`${this.apiUrl}/course/${courseId}?userId=${userId}`, {
      headers: this.getHeaders()
    }).pipe(
      tap((progressList) => {
        // Update local progress state
        const currentProgress = this.progressSubject.value;
        progressList.forEach(progress => {
          currentProgress.set(progress.lesson.id, progress);
        });
        this.progressSubject.next(new Map(currentProgress));
      }),
      catchError(error => {
        console.error('Error fetching user lesson progress:', error);
        // Return empty array to prevent logout
        return of([]);
      })
    );
  }

  getLessonProgress(lessonId: number): Observable<LessonProgress | any> {
    const currentUser = this.authService.getCurrentUser();
    const userId = currentUser?.id || 1;
    return this.http.get<LessonProgress | any>(`${this.apiUrl}/lesson/${lessonId}?userId=${userId}`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(error => {
        console.error('Error fetching lesson progress:', error);
        // Return null to prevent logout
        return of(null);
      })
    );
  }

  getCourseProgressPercentage(courseId: number): Observable<{percentage: number}> {
    const currentUser = this.authService.getCurrentUser();
    const userId = currentUser?.id || 1;
    return this.http.get<{percentage: number}>(`${this.apiUrl}/course/${courseId}/percentage?userId=${userId}`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(error => {
        console.error('Error fetching course progress percentage:', error);
        // Return 0% progress to prevent logout
        return of({ percentage: 0 });
      })
    );
  }

  isLessonCompleted(lessonId: number): boolean {
    const progress = this.progressSubject.value.get(lessonId);
    const isCompleted = progress ? (progress.completed === true) : false;
    console.log(`isLessonCompleted(${lessonId}):`, isCompleted, 'progress:', progress);
    return isCompleted;
  }

  getLessonWatchedDuration(lessonId: number): number {
    const progress = this.progressSubject.value.get(lessonId);
    return progress ? (progress.watchedDuration || 0) : 0;
  }

  loadCourseProgress(courseId: number): void {
    this.getUserLessonProgress(courseId).subscribe({
      next: (progress) => {
        console.log('Loaded course progress:', progress);
      },
      error: (error) => {
        console.error('Error loading course progress:', error);
      }
    });
  }
}
