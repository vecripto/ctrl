import { Component } from '@angular/core';

import { ClaimantDetailModalService } from '../../../core/services/claimant-detail-modal.service';

@Component({
  selector: 'app-claimant-detail-modal',
  standalone: true,
  templateUrl: './claimant-detail-modal.component.html',
  styleUrl: './claimant-detail-modal.component.css'
})
export class ClaimantDetailModalComponent {
  constructor(readonly claimantDetailModalService: ClaimantDetailModalService) {}

  close(): void {
    this.claimantDetailModalService.close();
  }
}
