import { Component, signal } from '@angular/core';

import { SelectedRoleService } from '../../../core/services/selected-role.service';
import { RoleAccessTabComponent } from '../role-access-tab/role-access-tab.component';

type TabKey = 'access';

@Component({
  selector: 'app-role-tabs',
  standalone: true,
  imports: [RoleAccessTabComponent],
  templateUrl: './role-tabs.component.html',
  styleUrl: './role-tabs.component.css'
})
export class RoleTabsComponent {
  readonly activeTab = signal<TabKey>('access');

  constructor(readonly selectedRoleService: SelectedRoleService) {}

  setActiveTab(tab: TabKey): void {
    this.activeTab.set(tab);
  }
}
