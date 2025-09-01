import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { ConstructionObservation, ConstructionData, UpdateConstructionDataRequest } from '../models/construction.model';

@Injectable({
  providedIn: 'root'
})
export class ConstructionDataService {
  private readonly apiUrl = 'https://localhost:5001/api/construction';
  private dataSubject = new BehaviorSubject<ConstructionObservation | null>(null);
  public data$ = this.dataSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadData();
  }

  loadData(): void {
    this.getConstructionData().subscribe({
      next: (data) => this.dataSubject.next(data),
      error: (error) => {
        console.error('Error loading construction data:', error);
        this.dataSubject.next(null);
      }
    });
  }

  getConstructionData(): Observable<ConstructionObservation> {
    return this.http.get<ConstructionObservation>(this.apiUrl);
  }

  getConstructionDataBySamplingTime(samplingTime: string): Observable<ConstructionData> {
    return this.http.get<ConstructionData>(`${this.apiUrl}/by-sampling-time?samplingTime=${encodeURIComponent(samplingTime)}`);
  }

  updateConstructionData(request: UpdateConstructionDataRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/update`, request);
  }

  getSamplingTimes(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/sampling-times`);
  }

  refreshData(): void {
    this.loadData();
  }
}