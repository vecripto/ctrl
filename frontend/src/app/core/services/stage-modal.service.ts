import { Injectable, signal } from '@angular/core';

import { ProceduralStage } from '../models/procedural-stage.model';

export interface StageModalState {
  stage: ProceduralStage | null;
}

@Injectable({ providedIn: 'root' })
export class StageModalService {
  readonly state = signal<StageModalState | null>(null);

  openForCreate(): void {
    this.state.set({ stage: null });
  }

  openForEdit(stage: ProceduralStage): void {
    this.state.set({ stage });
  }

  close(): void {
    this.state.set(null);
  }
}
