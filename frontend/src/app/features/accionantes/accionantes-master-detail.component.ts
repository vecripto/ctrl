import { Component } from '@angular/core';

import { AccionanteModalService } from '../../core/services/accionante-modal.service';
import { AccionanteListComponent } from './accionante-list/accionante-list.component';
import { AccionanteModalComponent } from './accionante-modal/accionante-modal.component';

@Component({
  selector: 'app-accionantes-master-detail',
  standalone: true,
  imports: [AccionanteListComponent, AccionanteModalComponent],
  templateUrl: './accionantes-master-detail.component.html',
  styleUrl: './accionantes-master-detail.component.css'
})
export class AccionantesMasterDetailComponent {
  constructor(readonly accionanteModalService: AccionanteModalService) {}
}
