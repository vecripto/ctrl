import { Component, signal } from '@angular/core';

import { SelectedCaseService } from '../../../core/services/selected-case.service';
import { CaseAccionantesTabComponent } from '../case-accionantes-tab/case-accionantes-tab.component';
import { CaseDataTabComponent } from '../case-data-tab/case-data-tab.component';
import { CaseFactTabComponent } from '../case-fact-tab/case-fact-tab.component';
import { CaseRelevantFactTabComponent } from '../case-relevant-fact-tab/case-relevant-fact-tab.component';

type TabKey = 'accionantes' | 'data' | 'facts' | 'relevantFacts';

@Component({
  selector: 'app-case-tabs',
  standalone: true,
  imports: [CaseAccionantesTabComponent, CaseDataTabComponent, CaseFactTabComponent, CaseRelevantFactTabComponent],
  templateUrl: './case-tabs.component.html',
  styleUrl: './case-tabs.component.css'
})
export class CaseTabsComponent {
  readonly activeTab = signal<TabKey>('accionantes');

  constructor(readonly selectedCaseService: SelectedCaseService) {}

  setActiveTab(tab: TabKey): void {
    this.activeTab.set(tab);
  }
}
