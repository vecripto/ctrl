import { Component } from '@angular/core';

import { UserListComponent } from './user-list/user-list.component';
import { UserTabsComponent } from './user-tabs/user-tabs.component';

@Component({
  selector: 'app-users-master-detail',
  standalone: true,
  imports: [UserListComponent, UserTabsComponent],
  templateUrl: './users-master-detail.component.html',
  styleUrl: './users-master-detail.component.css'
})
export class UsersMasterDetailComponent {}
