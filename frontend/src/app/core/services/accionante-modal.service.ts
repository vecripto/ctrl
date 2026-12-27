import { Injectable, signal } from '@angular/core';

import { Accionante } from '../models/accionante.model';

export interface AccionanteModalState {
  accionante: Accionante | null;
}

@Injectable({ providedIn: 'root' })
export class AccionanteModalService {
  readonly state = signal<AccionanteModalState | null>(null);

  openForCreate(): void {
    this.state.set({ accionante: null });
  }

  openForEdit(accionante: Accionante): void {
    this.state.set({ accionante });
  }

  close(): void {
    this.state.set(null);
  }
}
