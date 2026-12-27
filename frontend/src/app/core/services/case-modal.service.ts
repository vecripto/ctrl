import { Injectable, signal } from '@angular/core';

import { LegalCase } from '../models/case.model';

export interface CaseModalState {
  legalCase: LegalCase;
}

@Injectable({ providedIn: 'root' })
export class CaseModalService {
  readonly state = signal<CaseModalState | null>(null);

  openForEdit(legalCase: LegalCase): void {
    this.state.set({ legalCase });
  }

  close(): void {
    this.state.set(null);
  }
}
