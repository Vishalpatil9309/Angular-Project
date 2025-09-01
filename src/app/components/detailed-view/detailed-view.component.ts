import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, FormControl } from '@angular/forms';
import { ConstructionDataService } from '../../services/construction-data.service';
import { ConstructionObservation, ConstructionData, ConstructionProperty, UpdateConstructionDataRequest } from '../../models/construction.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-detailed-view',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="card">
      <div class="card-header">
        <h2>Detailed View</h2>
        <p>Edit construction data by sampling time</p>
      </div>
      <div class="card-content">
        <div *ngIf="loading" class="loading">
          Loading construction data...
        </div>
        
        <div *ngIf="error" class="error">
          <p>Error: {{ error }}</p>
          <button class="btn btn-primary" (click)="refreshData()">Retry</button>
        </div>
        
        <div *ngIf="!loading && !error" class="two-column">
          <!-- Left Sidebar - Sampling Times -->
          <div class="sidebar-container">
            <h3>Sampling Times</h3>
            <div class="sidebar">
              <div 
                *ngFor="let time of samplingTimes" 
                class="sidebar-item"
                [class.active]="selectedSamplingTime === time"
                (click)="selectSamplingTime(time)">
                {{ formatDate(time) }}
              </div>
              
              <div *ngIf="samplingTimes.length === 0" class="sidebar-item">
                No sampling times available
              </div>
            </div>
          </div>
          
          <!-- Right Side - Dynamic Form -->
          <div class="form-container">
            <div *ngIf="!selectedSamplingTime" class="no-selection">
              <p>Select a sampling time from the left to view and edit details.</p>
            </div>
            
            <div *ngIf="selectedSamplingTime && dynamicForm">
              <h3>Edit Details for {{ formatDate(selectedSamplingTime) }}</h3>
              
              <form [formGroup]="dynamicForm" (ngSubmit)="saveData()">
                <div formArrayName="properties">
                  <div 
                  *ngFor="let property of propertiesFormArray.controls; let i = index" 
                  [formGroupName]="i" 
                  class="form-group form-row"> <!-- ✅ Use .form-row to align items in one line -->

                  <!-- Label shown for all types -->
                  <label class="form-label" for="input_{{i}}">
                    {{ getPropertyLabel(i) }}
                  </label>

                  <!-- String Input -->
                  <input 
                    *ngIf="getPropertyType(i) === 'string'"
                    type="text" 
                    id="input_{{i}}"
                    formControlName="value" 
                    class="form-control">

                  <!-- Number Input -->
                  <input 
                    *ngIf="getPropertyType(i) === 'number'"
                    type="number" 
                    id="input_{{i}}"
                    step="0.1"
                    formControlName="value" 
                    class="form-control"
                    style="text-align: right;">

                  <!-- Boolean Checkbox -->
                  <input 
                    *ngIf="getPropertyType(i) === 'boolean'" 
                    type="checkbox" 
                    id="input_{{i}}"
                    formControlName="value" 
                    class="form-checkbox">
                </div>
                </div>
                
                <div class="form-actions">
                  <button type="submit" class="btn btn-primary" [disabled]="saving">
                    {{ saving ? 'Saving...' : 'Save' }}
                  </button>
                </div>
              </form>
              
              <div *ngIf="saveSuccess" class="success-message">
                Data saved successfully!
              </div>
              
              <div *ngIf="saveError" class="error-message">
                Error saving data: {{ saveError }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .loading, .error, .no-selection {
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
    
    .sidebar-container h3 {
      margin-bottom: 16px;
      color: #333;
      font-size: 18px;
    }
    
    .form-container h3 {
      margin-bottom: 24px;
      color: #333;
      font-size: 18px;
    }
    
    .checkbox-container {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    

    
    .checkbox-label {
      margin: 0;
      cursor: pointer;
      user-select: none;
    }
    
    .form-actions {
      display: flex;
      gap: 12px;
      margin-top: 24px;
      padding-top: 20px;
      justify-content: flex-end;
      border-top: 1px solid #e0e0e0;
    }
    
    .success-message {
      margin-top: 16px;
      padding: 12px;
      background-color: #e8f5e8;
      color: #2e7d32;
      border: 1px solid #c8e6c9;
      border-radius: 4px;
    }
    
    .error-message {
      margin-top: 16px;
      padding: 12px;
      background-color: #ffebee;
      color: #c62828;
      border: 1px solid #ffcdd2;
      border-radius: 4px;
    }
    
    .form-group {
      margin-bottom: 20px;
    }
    
  

    .form-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.form-label {
  min-width: 150px;
  font-weight: 500;
  color: #333;
}

.form-control {
  flex: 1;
  padding: 8px;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.form-checkbox {
  width: 18px;
  height: 18px;
  accent-color: #1976d2;
}
    
    @media (max-width: 768px) {
      .two-column {
        grid-template-columns: 1fr;
      }
      
      .sidebar-container {
        margin-bottom: 20px;
      }
    }
  `]
})
export class DetailedViewComponent implements OnInit, OnDestroy {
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
    debugger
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
          
          // Clear success message after 3 seconds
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