import { Component } from '@angular/core';

import { AccionanteListComponent } from './accionante-list/accionante-list.component';
import { AccionanteTabsComponent } from './accionante-tabs/accionante-tabs.component';

@Component({
  selector: 'app-accionantes-master-detail',
  standalone: true,
  imports: [AccionanteListComponent, AccionanteTabsComponent],
  templateUrl: './accionantes-master-detail.component.html',
  styleUrl: './accionantes-master-detail.component.css'
})
export class AccionantesMasterDetailComponent {}
