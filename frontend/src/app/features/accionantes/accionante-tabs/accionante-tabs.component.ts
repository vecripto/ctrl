import { Component, signal } from '@angular/core';

import { SelectedAccionanteService } from '../../../core/services/selected-accionante.service';
import { AccionanteFormTabComponent } from '../accionante-form-tab/accionante-form-tab.component';

type TabKey = 'general';

@Component({
  selector: 'app-accionante-tabs',
  standalone: true,
  imports: [AccionanteFormTabComponent],
  templateUrl: './accionante-tabs.component.html',
  styleUrl: './accionante-tabs.component.css'
})
export class AccionanteTabsComponent {
  readonly activeTab = signal<TabKey>('general');

  constructor(readonly selectedAccionanteService: SelectedAccionanteService) {}

  setActiveTab(tab: TabKey): void {
    this.activeTab.set(tab);
  }
}
