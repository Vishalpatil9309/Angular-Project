import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConstructionData, ConstructionProperty, UpdateConstructionDataRequest } from '../../models/construction.model';
import { Subject, takeUntil } from 'rxjs';
import { ConstructionDataService } from '../../services/construction-data.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-detailed',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './detailed.component.html',
  styleUrl: './detailed.component.css'
})
// export class DetailedComponent {

// }


export class DetailedComponent implements OnInit, OnDestroy {
  samplingTimes: string[] = [];
  selectedSamplingTime: string | null = null;
  selectedData: ConstructionData | null = null;
  dynamicForm: FormGroup | null = null;
  
  loading = true;
  error: string | null = null;
  saving = false;
  saveSuccess = false;
  saveError: string | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(
    private constructionDataService: ConstructionDataService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadData(): void {
    this.loading = true;
    this.error = null;
    
    this.constructionDataService.data$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.loading = false;
          if (data) {
            this.samplingTimes = data.datas.map(d => d.samplingTime).sort();
            if (this.samplingTimes.length > 0 && !this.selectedSamplingTime) {
              this.selectSamplingTime(this.samplingTimes[0]);
            }
          } else {
            this.samplingTimes = [];
          }
        },
        error: (error) => {
          this.loading = false;
          this.error = 'Failed to load construction data';
          console.error('Error in detailed view:', error);
        }
      });
  }

  selectSamplingTime(samplingTime: string): void {
    this.selectedSamplingTime = samplingTime;
    this.clearMessages();
    
    this.constructionDataService.getConstructionDataBySamplingTime(samplingTime)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.selectedData = data;
          this.buildDynamicForm(data);
        },
        error: (error) => {
          this.error = 'Failed to load detailed data for selected time';
          console.error('Error loading detailed data:', error);
        }
      });
  }

  private buildDynamicForm(data: ConstructionData): void {
    const propertiesFormArray = this.fb.array(
      data.properties.map(prop => this.fb.group({
        label: [prop.label],
        value: [prop.value]
      }))
    );

    this.dynamicForm = this.fb.group({
      properties: propertiesFormArray
    });
  }

  get propertiesFormArray(): FormArray {
    return this.dynamicForm?.get('properties') as FormArray;
  }

  getPropertyLabel(index: number): string {
    return this.propertiesFormArray.at(index).get('label')?.value || '';
  }

  getPropertyType(index: number): string {
    const value = this.propertiesFormArray.at(index).get('value')?.value;
    
    if (typeof value === 'boolean') return 'boolean';
    if (typeof value === 'number') return 'number';
    return 'string';
  }

  saveData(): void {
    if (!this.dynamicForm || !this.selectedSamplingTime) return;
    
    this.saving = true;
    this.clearMessages();
    
    const formValue = this.dynamicForm.value;
    const properties: ConstructionProperty[] = formValue.properties.map((prop: any) => ({
      label: prop.label,
      value: prop.value
    }));
    
    const request: UpdateConstructionDataRequest = {
      samplingTime: this.selectedSamplingTime,
      properties: properties
    };
    
    this.constructionDataService.updateConstructionData(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.saving = false;
          this.saveSuccess = true;
          this.constructionDataService.refreshData();
          
          setTimeout(() => {
            this.saveSuccess = false;
          }, 3000);
        },
        error: (error) => {
          this.saving = false;
          this.saveError = 'Failed to save data. Please try again.';
          console.error('Error saving data:', error);
        }
      });
  }

  resetForm(): void {
    if (this.selectedData) {
      this.buildDynamicForm(this.selectedData);
      this.clearMessages();
    }
  }

  private clearMessages(): void {
    this.saveSuccess = false;
    this.saveError = null;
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

  refreshData(): void {
    this.constructionDataService.refreshData();
    this.loadData();
  }
}
