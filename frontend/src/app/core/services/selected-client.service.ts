import { Injectable, signal } from '@angular/core';

import { Client } from '../models/client.model';

@Injectable({ providedIn: 'root' })
export class SelectedClientService {
  readonly selectedClient = signal<Client | null>(null);

  select(client: Client | null): void {
    this.selectedClient.set(client);
  }
}
