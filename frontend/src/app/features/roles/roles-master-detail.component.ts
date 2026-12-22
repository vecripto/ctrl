import { Component } from '@angular/core';

import { RoleModalService } from '../../core/services/role-modal.service';
import { RoleListComponent } from './role-list/role-list.component';
import { RoleModalComponent } from './role-modal/role-modal.component';
import { RoleTabsComponent } from './role-tabs/role-tabs.component';

@Component({
  selector: 'app-roles-master-detail',
  standalone: true,
  imports: [RoleListComponent, RoleTabsComponent, RoleModalComponent],
  templateUrl: './roles-master-detail.component.html',
  styleUrl: './roles-master-detail.component.css'
})
export class RolesMasterDetailComponent {
  constructor(readonly roleModalService: RoleModalService) {}
}
