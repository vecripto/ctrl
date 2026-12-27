import { Injectable, signal } from '@angular/core';

import { Claimant } from '../models/claimant.model';

export interface ClaimantModalState {
  claimant: Claimant | null;
}

@Injectable({ providedIn: 'root' })
export class ClaimantModalService {
  readonly state = signal<ClaimantModalState | null>(null);

  openForCreate(): void {
    this.state.set({ claimant: null });
  }

  openForEdit(claimant: Claimant): void {
    this.state.set({ claimant });
  }

  close(): void {
    this.state.set(null);
  }
}
