import { Component } from '@angular/core';

import { SelectedClaimantService } from '../../../core/services/selected-claimant.service';

@Component({
  selector: 'app-claimant-detail-tab',
  standalone: true,
  templateUrl: './claimant-detail-tab.component.html',
  styleUrl: './claimant-detail-tab.component.css'
})
export class ClaimantDetailTabComponent {
  constructor(readonly selectedClaimantService: SelectedClaimantService) {}
}
