import { Component } from '@angular/core';

import { ClaimantModalService } from '../../core/services/claimant-modal.service';
import { ClaimantListComponent } from './claimant-list/claimant-list.component';
import { ClaimantModalComponent } from './claimant-modal/claimant-modal.component';
import { ClaimantTabsComponent } from './claimant-tabs/claimant-tabs.component';

@Component({
  selector: 'app-claimants-master-detail',
  standalone: true,
  imports: [ClaimantListComponent, ClaimantTabsComponent, ClaimantModalComponent],
  templateUrl: './claimants-master-detail.component.html',
  styleUrl: './claimants-master-detail.component.css'
})
export class ClaimantsMasterDetailComponent {
  constructor(readonly claimantModalService: ClaimantModalService) {}
}
