import { Component, effect, OnInit, signal, untracked } from '@angular/core';

import { Accionante } from '../../../core/models/accionante.model';
import { AccionanteService } from '../../../core/services/accionante.service';
import { EntityChangeEvent, EntityEventBusService } from '../../../core/services/entity-event-bus.service';
import { SelectedAccionanteService } from '../../../core/services/selected-accionante.service';

@Component({
  selector: 'app-accionante-list',
  standalone: true,
  templateUrl: './accionante-list.component.html',
  styleUrl: './accionante-list.component.css'
})
export class AccionanteListComponent implements OnInit {
  readonly accionantes = signal<Accionante[]>([]);
  readonly loading = signal(false);

  private lastHandledEvent: EntityChangeEvent | null = null;

  constructor(
    private readonly accionanteService: AccionanteService,
    readonly selectedAccionanteService: SelectedAccionanteService,
    private readonly eventBus: EntityEventBusService
  ) {
    effect(() => {
      const event = this.eventBus.lastEvent();
      const isNewRelevantEvent = event && event !== this.lastHandledEvent && event.entity === 'accionante';

      if (isNewRelevantEvent) {
        this.lastHandledEvent = event;
        untracked(() => this.loadAccionantes());
      }
    });
  }

  ngOnInit(): void {
    this.loadAccionantes();
  }

  select(accionante: Accionante): void {
    this.selectedAccionanteService.select(accionante);
  }

  newAccionante(): void {
    this.selectedAccionanteService.select(null);
  }

  private loadAccionantes(): void {
    this.loading.set(true);
    const previouslySelectedId = this.selectedAccionanteService.selectedAccionante()?.id;

    this.accionanteService.listAccionantes().subscribe({
      next: (accionantes) => {
        this.accionantes.set(accionantes);
        this.loading.set(false);

        if (previouslySelectedId != null) {
          const refreshed = accionantes.find((accionante) => accionante.id === previouslySelectedId) ?? null;
          this.selectedAccionanteService.select(refreshed);
        }
      },
      error: () => this.loading.set(false)
    });
  }
}
