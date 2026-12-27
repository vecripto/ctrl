import { Component, signal } from '@angular/core';

import { SelectedCaseService } from '../../../core/services/selected-case.service';
import { CaseClaimantsTabComponent } from '../case-claimants-tab/case-claimants-tab.component';
import { CaseDataTabComponent } from '../case-data-tab/case-data-tab.component';
import { CaseFactTabComponent } from '../case-fact-tab/case-fact-tab.component';
import { CaseProceduralStagesTabComponent } from '../case-procedural-stages-tab/case-procedural-stages-tab.component';
import { CaseRelevantFactTabComponent } from '../case-relevant-fact-tab/case-relevant-fact-tab.component';

type TabKey = 'claimants' | 'data' | 'facts' | 'relevantFacts' | 'stages';

@Component({
  selector: 'app-case-tabs',
  standalone: true,
  imports: [
    CaseClaimantsTabComponent,
    CaseDataTabComponent,
    CaseFactTabComponent,
    CaseRelevantFactTabComponent,
    CaseProceduralStagesTabComponent
  ],
  templateUrl: './case-tabs.component.html',
  styleUrl: './case-tabs.component.css'
})
export class CaseTabsComponent {
  readonly activeTab = signal<TabKey>('claimants');

  constructor(readonly selectedCaseService: SelectedCaseService) {}

  setActiveTab(tab: TabKey): void {
    this.activeTab.set(tab);
  }
}
