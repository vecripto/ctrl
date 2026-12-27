import { Injectable, signal } from '@angular/core';

import { Claimant } from '../models/claimant.model';

export interface ClaimantDetailModalState {
  claimant: Claimant;
}

@Injectable({ providedIn: 'root' })
export class ClaimantDetailModalService {
  private readonly _state = signal<ClaimantDetailModalState | null>(null);
  readonly state = this._state.asReadonly();

  open(claimant: Claimant): void {
    this._state.set({ claimant });
  }

  close(): void {
    this._state.set(null);
  }
}
