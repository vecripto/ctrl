import { Component } from '@angular/core';

import { StageModalService } from '../../core/services/stage-modal.service';
import { CaseTypeListComponent } from './case-type-list/case-type-list.component';
import { CaseTypeStageModalComponent } from './case-type-stage-modal/case-type-stage-modal.component';
import { CaseTypeTabsComponent } from './case-type-tabs/case-type-tabs.component';

@Component({
  selector: 'app-case-types-master-detail',
  standalone: true,
  imports: [CaseTypeListComponent, CaseTypeTabsComponent, CaseTypeStageModalComponent],
  templateUrl: './case-types-master-detail.component.html',
  styleUrl: './case-types-master-detail.component.css'
})
export class CaseTypesMasterDetailComponent {
  constructor(readonly stageModalService: StageModalService) {}
}
