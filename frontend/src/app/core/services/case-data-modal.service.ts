import { Injectable, signal } from '@angular/core';

import { CaseData } from '../models/case-data.model';

export interface CaseDataModalState {
  entry: CaseData | null;
}

@Injectable({ providedIn: 'root' })
export class CaseDataModalService {
  readonly state = signal<CaseDataModalState | null>(null);

  openForCreate(): void {
    this.state.set({ entry: null });
  }

  openForEdit(entry: CaseData): void {
    this.state.set({ entry });
  }

  close(): void {
    this.state.set(null);
  }
}
