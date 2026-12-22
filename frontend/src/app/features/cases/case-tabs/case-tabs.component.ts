import { Component, signal } from '@angular/core';

import { SelectedCaseService } from '../../../core/services/selected-case.service';
import { CaseAccionantesTabComponent } from '../case-accionantes-tab/case-accionantes-tab.component';
import { CaseFormTabComponent } from '../case-form-tab/case-form-tab.component';

type TabKey = 'general' | 'accionantes';

@Component({
  selector: 'app-case-tabs',
  standalone: true,
  imports: [CaseFormTabComponent, CaseAccionantesTabComponent],
  templateUrl: './case-tabs.component.html',
  styleUrl: './case-tabs.component.css'
})
export class CaseTabsComponent {
  readonly activeTab = signal<TabKey>('general');

  constructor(readonly selectedCaseService: SelectedCaseService) {}

  setActiveTab(tab: TabKey): void {
    this.activeTab.set(tab);
  }
}
