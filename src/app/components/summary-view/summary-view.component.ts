import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConstructionDataService } from '../../services/construction-data.service';
import { ConstructionObservation, SummaryViewItem } from '../../models/construction.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-summary-view',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card">
      <div class="card-header">
        <h2>Summary View</h2>
        <p>Construction project data overview</p>
      </div>
      <div class="card-content">
        <div *ngIf="loading" class="loading">
          Loading construction data...
        </div>
        
        <div *ngIf="error" class="error">
          <p>Error loading data: {{ error }}</p>
          <button class="btn btn-primary" (click)="refreshData()">Retry</button>
        </div>
        
        <div *ngIf="!loading && !error && summaryData.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Sampling Time</th>
                <th>Project Name</th>
                <th>Construction Count</th>
                <th>Is Construction Completed</th>
                <th>Length of the road</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of summaryData">
                <td>{{ formatDate(item.samplingTime) }}</td>
                <td>{{ item.projectName || 'N/A' }}</td>
                <td>{{ item.constructionCount ?? 'N/A' }}</td>
                <td>
                  <span [class]="getCompletionStatusClass(item.isConstructionCompleted)">
                    {{ formatBoolean(item.isConstructionCompleted) }}
                  </span>
                </td>
                <td>{{ formatLength(item.lengthOfRoad) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div *ngIf="!loading && !error && summaryData.length === 0" class="no-data">
          <p>No construction data available.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .loading, .error, .no-data {
      text-align: center;
      padding: 40px 20px;
      color: #666;
    }
    
    .error {
      color: #d32f2f;
    }
    
    .error button {
      margin-top: 16px;
    }
    
    .status-completed {
      color: #388e3c;
      font-weight: 500;
    }
    
    .status-not-completed {
      color: #d32f2f;
      font-weight: 500;
    }
    
    .status-na {
      color: #666;
      font-style: italic;
    }
    
    .table th {
      background-color: #f5f5f5;
      font-weight: 600;
      color: #333;
    }
    
    .table td {
      vertical-align: middle;
    }
  `]
})
export class SummaryViewComponent implements OnInit, OnDestroy {
  summaryData: SummaryViewItem[] = [];
  loading = true;
  error: string | null = null;
  private destroy$ = new Subject<void>();

  constructor(private constructionDataService: ConstructionDataService) {}

  ngOnInit(): void {
    this.loadSummaryData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadSummaryData(): void {
    this.loading = true;
    this.error = null;
    
    this.constructionDataService.data$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.loading = false;
          if (data) {
            this.summaryData = this.transformToSummaryData(data);
          } else {
            this.summaryData = [];
          }
        },
        error: (error) => {
          this.loading = false;
          this.error = 'Failed to load construction data';
          console.error('Error in summary view:', error);
        }
      });
  }

  private transformToSummaryData(observation: ConstructionObservation): SummaryViewItem[] {
    return observation.datas.map(data => {
      const item: SummaryViewItem = {
        samplingTime: data.samplingTime,
        projectName: ''
      };

      // Extract properties based on labels
      data.properties.forEach(prop => {
        const label = prop.label.toLowerCase();
        
        if (label.includes('project name')) {
          item.projectName = prop.value as string;
        } else if (label.includes('construction count')) {
          item.constructionCount = prop.value as number;
        } else if (label.includes('construction completed') || label.includes('contruction completed')) {
          item.isConstructionCompleted = prop.value as boolean;
        } else if (label.includes('length of the road') || label.includes('length of road')) {
          item.lengthOfRoad = prop.value as number;
        }
      });

      return item;
    });
  }

  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch {
      return dateString;
    }
  }

  formatBoolean(value: boolean | undefined): string {
    if (value === undefined || value === null) {
      return 'N/A';
    }
    return value ? 'True' : 'False';
  }

  formatLength(value: number | undefined): string {
    if (value === undefined || value === null) {
      return 'N/A';
    }
    return value + ' km';
  }

  getCompletionStatusClass(value: boolean | undefined): string {
    if (value === undefined || value === null) {
      return 'status-na';
    }
    return value ? 'status-completed' : 'status-not-completed';
  }

  refreshData(): void {
    this.constructionDataService.refreshData();
    this.loadSummaryData();
  }
}