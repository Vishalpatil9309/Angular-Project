import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ConstructionObservation, SummaryViewItem } from 'src/app/models/construction.model';
import { ConstructionDataService } from 'src/app/services/construction-data.service';

@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './summary.component.html',
  styleUrl: './summary.component.css'
})
// export class SummaryComponent {

// }

export class SummaryComponent implements OnInit, OnDestroy {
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
