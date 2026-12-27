import { Component, signal } from '@angular/core';

import { SelectedClaimantService } from '../../../core/services/selected-claimant.service';
import { ClaimantCasesTabComponent } from '../claimant-cases-tab/claimant-cases-tab.component';
import { ClaimantDetailTabComponent } from '../claimant-detail-tab/claimant-detail-tab.component';

type TabKey = 'detail' | 'cases';

@Component({
  selector: 'app-claimant-tabs',
  standalone: true,
  imports: [ClaimantDetailTabComponent, ClaimantCasesTabComponent],
  templateUrl: './claimant-tabs.component.html',
  styleUrl: './claimant-tabs.component.css'
})
export class ClaimantTabsComponent {
  readonly activeTab = signal<TabKey>('detail');

  constructor(readonly selectedClaimantService: SelectedClaimantService) {}

  setActiveTab(tab: TabKey): void {
    this.activeTab.set(tab);
  }
}
