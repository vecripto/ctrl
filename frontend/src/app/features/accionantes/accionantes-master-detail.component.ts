import { Component } from '@angular/core';

import { AccionanteModalService } from '../../core/services/accionante-modal.service';
import { AccionanteListComponent } from './accionante-list/accionante-list.component';
import { AccionanteModalComponent } from './accionante-modal/accionante-modal.component';
import { AccionanteTabsComponent } from './accionante-tabs/accionante-tabs.component';

@Component({
  selector: 'app-accionantes-master-detail',
  standalone: true,
  imports: [AccionanteListComponent, AccionanteTabsComponent, AccionanteModalComponent],
  templateUrl: './accionantes-master-detail.component.html',
  styleUrl: './accionantes-master-detail.component.css'
})
export class AccionantesMasterDetailComponent {
  constructor(readonly accionanteModalService: AccionanteModalService) {}
}
