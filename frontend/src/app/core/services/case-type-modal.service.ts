import { Injectable, signal } from '@angular/core';

import { CaseTypeOption } from '../models/case.model';

export interface CaseTypeModalState {
  caseType: CaseTypeOption | null;
}

@Injectable({ providedIn: 'root' })
export class CaseTypeModalService {
  readonly state = signal<CaseTypeModalState | null>(null);

  openForCreate(): void {
    this.state.set({ caseType: null });
  }

  openForEdit(caseType: CaseTypeOption): void {
    this.state.set({ caseType });
  }

  close(): void {
    this.state.set(null);
  }
}
