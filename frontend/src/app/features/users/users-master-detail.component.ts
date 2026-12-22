import { Component } from '@angular/core';

import { UserModalService } from '../../core/services/user-modal.service';
import { UserListComponent } from './user-list/user-list.component';
import { UserModalComponent } from './user-modal/user-modal.component';
import { UserTabsComponent } from './user-tabs/user-tabs.component';

@Component({
  selector: 'app-users-master-detail',
  standalone: true,
  imports: [UserListComponent, UserTabsComponent, UserModalComponent],
  templateUrl: './users-master-detail.component.html',
  styleUrl: './users-master-detail.component.css'
})
export class UsersMasterDetailComponent {
  constructor(readonly userModalService: UserModalService) {}
}
