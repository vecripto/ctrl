import { Injectable, signal } from '@angular/core';

export interface EntityChangeEvent {
  entity: string;
  id?: number;
  action: 'created' | 'updated' | 'deleted';
}

@Injectable({ providedIn: 'root' })
export class EntityEventBusService {
  private readonly _lastEvent = signal<EntityChangeEvent | null>(null);

  readonly lastEvent = this._lastEvent.asReadonly();

  emit(event: EntityChangeEvent): void {
    this._lastEvent.set(event);
  }
}
