import { Component } from '@angular/core';

import { RoleListComponent } from './role-list/role-list.component';
import { RoleTabsComponent } from './role-tabs/role-tabs.component';

@Component({
  selector: 'app-roles-master-detail',
  standalone: true,
  imports: [RoleListComponent, RoleTabsComponent],
  templateUrl: './roles-master-detail.component.html',
  styleUrl: './roles-master-detail.component.css'
})
export class RolesMasterDetailComponent {}
