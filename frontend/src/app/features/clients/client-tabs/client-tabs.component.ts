import { Component, signal } from '@angular/core';

import { SelectedClientService } from '../../../core/services/selected-client.service';
import { ClientFormTabComponent } from '../client-form-tab/client-form-tab.component';

type TabKey = 'general';

@Component({
  selector: 'app-client-tabs',
  standalone: true,
  imports: [ClientFormTabComponent],
  templateUrl: './client-tabs.component.html',
  styleUrl: './client-tabs.component.css'
})
export class ClientTabsComponent {
  readonly activeTab = signal<TabKey>('general');

  constructor(readonly selectedClientService: SelectedClientService) {}

  setActiveTab(tab: TabKey): void {
    this.activeTab.set(tab);
  }
}
