import { Component, signal } from '@angular/core';

import { SelectedUserService } from '../../../core/services/selected-user.service';
import { UserPasswordTabComponent } from '../user-password-tab/user-password-tab.component';
import { UserRolesTabComponent } from '../user-roles-tab/user-roles-tab.component';

type TabKey = 'roles' | 'password';

@Component({
  selector: 'app-user-tabs',
  standalone: true,
  imports: [UserRolesTabComponent, UserPasswordTabComponent],
  templateUrl: './user-tabs.component.html',
  styleUrl: './user-tabs.component.css'
})
export class UserTabsComponent {
  readonly activeTab = signal<TabKey>('roles');

  constructor(readonly selectedUserService: SelectedUserService) {}

  setActiveTab(tab: TabKey): void {
    this.activeTab.set(tab);
  }
}
