import { Component, signal } from '@angular/core';

import { SelectedCaseTypeService } from '../../../core/services/selected-case-type.service';
import { CaseTypeFormTabComponent } from '../case-type-form-tab/case-type-form-tab.component';
import { CaseTypeStagesTabComponent } from '../case-type-stages-tab/case-type-stages-tab.component';

type TabKey = 'general' | 'stages';

@Component({
  selector: 'app-case-type-tabs',
  standalone: true,
  imports: [CaseTypeFormTabComponent, CaseTypeStagesTabComponent],
  templateUrl: './case-type-tabs.component.html',
  styleUrl: './case-type-tabs.component.css'
})
export class CaseTypeTabsComponent {
  readonly activeTab = signal<TabKey>('general');

  constructor(readonly selectedCaseTypeService: SelectedCaseTypeService) {}

  setActiveTab(tab: TabKey): void {
    this.activeTab.set(tab);
  }
}
