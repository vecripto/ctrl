import { Injectable, signal } from '@angular/core';

import { Claimant } from '../models/claimant.model';

@Injectable({ providedIn: 'root' })
export class SelectedClaimantService {
  readonly selectedClaimant = signal<Claimant | null>(null);

  select(claimant: Claimant | null): void {
    this.selectedClaimant.set(claimant);
  }
}
