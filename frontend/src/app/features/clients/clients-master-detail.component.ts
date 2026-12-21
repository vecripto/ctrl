import { Component } from '@angular/core';

import { ClientListComponent } from './client-list/client-list.component';
import { ClientTabsComponent } from './client-tabs/client-tabs.component';

@Component({
  selector: 'app-clients-master-detail',
  standalone: true,
  imports: [ClientListComponent, ClientTabsComponent],
  templateUrl: './clients-master-detail.component.html',
  styleUrl: './clients-master-detail.component.css'
})
export class ClientsMasterDetailComponent {}
