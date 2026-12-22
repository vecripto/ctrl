import { Injectable, signal } from '@angular/core';

import { Accionante } from '../models/accionante.model';

@Injectable({ providedIn: 'root' })
export class SelectedAccionanteService {
  readonly selectedAccionante = signal<Accionante | null>(null);

  select(accionante: Accionante | null): void {
    this.selectedAccionante.set(accionante);
  }
}
