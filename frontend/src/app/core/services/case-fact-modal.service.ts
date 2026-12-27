import { Injectable, signal } from '@angular/core';

import { CaseFact } from '../models/case-fact.model';

export interface CaseFactModalState {
  entry: CaseFact | null;
}

@Injectable({ providedIn: 'root' })
export class CaseFactModalService {
  readonly state = signal<CaseFactModalState | null>(null);

  openForCreate(): void {
    this.state.set({ entry: null });
  }

  openForEdit(entry: CaseFact): void {
    this.state.set({ entry });
  }

  close(): void {
    this.state.set(null);
  }
}
