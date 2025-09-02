import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SummaryViewComponent } from './components/summary-view/summary-view.component';
import { DetailedViewComponent } from './components/detailed-view/detailed-view.component';
import { DetailedComponent } from './components/detailed/detailed.component';
import { SummaryComponent } from './components/summary/summary.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, SummaryViewComponent, DetailedViewComponent,DetailedComponent,SummaryComponent],
  template: `
    <div class="app-container">
      <!-- Header -->
      <header class="app-header">
        <div class="container">
          <h1>
            <i class="material-icons">construction</i>
            Construction Tracker
          </h1>
          <p>Manage and track construction project data</p>
        </div>
      </header>

      <!-- Main Content -->
      <main class="app-main">
        <div class="container">
          <!-- Tab Navigation -->
          <nav class="tabs">
            <button 
              class="tab" 
              [class.active]="activeTab === 'summary'"
              (click)="setActiveTab('summary')">
              <i class="material-icons">table_view</i>
              Summary View
            </button>
            <button 
              class="tab" 
              [class.active]="activeTab === 'detailed'"
              (click)="setActiveTab('detailed')">
              <i class="material-icons">edit</i>
              Detailed View
            </button>
          </nav>

          <!-- Tab Content -->
          <div class="tab-content">
            <app-summary *ngIf="activeTab === 'summary'"></app-summary>
            <app-detailed *ngIf="activeTab === 'detailed'"></app-detailed>
          </div>
        </div>
      </main>

      <!-- Footer -->
      <footer class="app-footer">
        <div class="container">
          <p>&copy; 2024 Construction Tracker. Built with Angular & .NET Core 8.</p>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .app-header {
      background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%);
      color: white;
      padding: 24px 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .app-header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .app-header h1 i {
      font-size: 32px;
    }

    .app-header p {
      margin: 8px 0 0 0;
      opacity: 0.9;
      font-size: 16px;
    }

    .app-main {
      flex: 1;
      padding: 20px 0;
      background-color: #f5f5f5;
    }

    .tabs {
      display: flex;
      background: white;
      border-radius: 8px 8px 0 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .tab {
      flex: 1;
      padding: 16px 24px;
      border: none;
      background: white;
      color: #666;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border-bottom: 3px solid transparent;
    }

    .tab:hover {
      background-color: #f5f5f5;
      color: #333;
    }

    .tab.active {
      background-color: #e3f2fd;
      color: #1976d2;
      border-bottom-color: #1976d2;
    }

    .tab i {
      font-size: 20px;
    }

    .tab-content {
      background: white;
      border-radius: 0 0 8px 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      min-height: 500px;
    }

    .app-footer {
      background-color: #333;
      color: white;
      padding: 16px 0;
      text-align: center;
      margin-top: auto;
    }

    .app-footer p {
      margin: 0;
      opacity: 0.8;
    }

    @media (max-width: 768px) {
      .app-header h1 {
        font-size: 24px;
      }
      
      .app-header h1 i {
        font-size: 28px;
      }
      
      .tab {
        padding: 12px 16px;
        font-size: 14px;
      }
      
      .tab i {
        font-size: 18px;
      }
      
      .app-main {
        padding: 16px 0;
      }
    }

    @media (max-width: 480px) {
      .tabs {
        flex-direction: column;
      }
      
      .tab {
        border-bottom: 1px solid #e0e0e0;
        border-radius: 0;
      }
      
      .tab.active {
        border-bottom-color: #e0e0e0;
        border-left: 3px solid #1976d2;
      }
    }
  `]
})
export class AppComponent {
  title = 'Construction Tracker';
  activeTab: 'summary' | 'detailed' = 'summary';

  setActiveTab(tab: 'summary' | 'detailed'): void {
    this.activeTab = tab;
  }
}