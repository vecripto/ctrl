import { Component, signal } from '@angular/core';

import { SelectedAccionanteService } from '../../../core/services/selected-accionante.service';
import { AccionanteCasesTabComponent } from '../accionante-cases-tab/accionante-cases-tab.component';

type TabKey = 'cases';

@Component({
  selector: 'app-accionante-tabs',
  standalone: true,
  imports: [AccionanteCasesTabComponent],
  templateUrl: './accionante-tabs.component.html',
  styleUrl: './accionante-tabs.component.css'
})
export class AccionanteTabsComponent {
  readonly activeTab = signal<TabKey>('cases');

  constructor(readonly selectedAccionanteService: SelectedAccionanteService) {}

  setActiveTab(tab: TabKey): void {
    this.activeTab.set(tab);
  }
}
