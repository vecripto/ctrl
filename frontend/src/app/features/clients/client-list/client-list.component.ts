import { Component, effect, OnInit, signal, untracked } from '@angular/core';

import { Client } from '../../../core/models/client.model';
import { ClientService } from '../../../core/services/client.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedClientService } from '../../../core/services/selected-client.service';

@Component({
  selector: 'app-client-list',
  standalone: true,
  templateUrl: './client-list.component.html',
  styleUrl: './client-list.component.css'
})
export class ClientListComponent implements OnInit {
  readonly clients = signal<Client[]>([]);
  readonly loading = signal(false);

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    private readonly clientService: ClientService,
    readonly selectedClientService: SelectedClientService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const event = this.eventBus.lastEvent();
      const isNewRelevantEvent = event && event !== this.lastHandledEvent && event.entity === 'client';

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.loadClients());
      }
    });
  }

  ngOnInit(): void {
    this.loadClients();
  }

  select(client: Client): void {
    this.selectedClientService.select(client);
  }

  newClient(): void {
    this.selectedClientService.select(null);
  }

  private loadClients(): void {
    this.loading.set(true);
    const previouslySelectedId = this.selectedClientService.selectedClient()?.id;

    this.clientService.listClients().subscribe({
      next: (clients) => {
        this.clients.set(clients);
        this.loading.set(false);

        if (previouslySelectedId != null) {
          const refreshed = clients.find((client) => client.id === previouslySelectedId) ?? null;
          this.selectedClientService.select(refreshed);
        }
      },
      error: () => this.loading.set(false)
    });
  }
}
