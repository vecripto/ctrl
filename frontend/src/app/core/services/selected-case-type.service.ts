import { Injectable, signal } from '@angular/core';

import { CaseTypeOption } from '../models/case.model';

@Injectable({ providedIn: 'root' })
export class SelectedCaseTypeService {
  readonly selectedCaseType = signal<CaseTypeOption | null>(null);

  select(caseType: CaseTypeOption | null): void {
    this.selectedCaseType.set(caseType);
  }
}
