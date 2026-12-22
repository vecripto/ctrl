import { Injectable, signal } from '@angular/core';

import { LegalCase } from '../models/case.model';

@Injectable({ providedIn: 'root' })
export class SelectedCaseService {
  readonly selectedCase = signal<LegalCase | null>(null);

  select(legalCase: LegalCase | null): void {
    this.selectedCase.set(legalCase);
  }
}
