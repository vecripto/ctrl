import { Injectable, signal } from '@angular/core';

import { CaseRelevantFact } from '../models/case-relevant-fact.model';

export interface CaseRelevantFactModalState {
  entry: CaseRelevantFact | null;
}

@Injectable({ providedIn: 'root' })
export class CaseRelevantFactModalService {
  readonly state = signal<CaseRelevantFactModalState | null>(null);

  openForCreate(): void {
    this.state.set({ entry: null });
  }

  openForEdit(entry: CaseRelevantFact): void {
    this.state.set({ entry });
  }

  close(): void {
    this.state.set(null);
  }
}
