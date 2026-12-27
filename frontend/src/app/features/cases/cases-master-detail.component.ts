import { Component } from '@angular/core';

import { CaseDataModalService } from '../../core/services/case-data-modal.service';
import { CaseFactModalService } from '../../core/services/case-fact-modal.service';
import { CaseModalService } from '../../core/services/case-modal.service';
import { CaseRelevantFactModalService } from '../../core/services/case-relevant-fact-modal.service';
import { CaseDataModalComponent } from './case-data-modal/case-data-modal.component';
import { CaseFactModalComponent } from './case-fact-modal/case-fact-modal.component';
import { CaseListComponent } from './case-list/case-list.component';
import { CaseModalComponent } from './case-modal/case-modal.component';
import { CaseRelevantFactModalComponent } from './case-relevant-fact-modal/case-relevant-fact-modal.component';
import { CaseTabsComponent } from './case-tabs/case-tabs.component';

@Component({
  selector: 'app-cases-master-detail',
  standalone: true,
  imports: [
    CaseListComponent,
    CaseTabsComponent,
    CaseModalComponent,
    CaseDataModalComponent,
    CaseFactModalComponent,
    CaseRelevantFactModalComponent
  ],
  templateUrl: './cases-master-detail.component.html',
  styleUrl: './cases-master-detail.component.css'
})
export class CasesMasterDetailComponent {
  constructor(
    readonly caseModalService: CaseModalService,
    readonly caseDataModalService: CaseDataModalService,
    readonly caseFactModalService: CaseFactModalService,
    readonly caseRelevantFactModalService: CaseRelevantFactModalService
  ) {}
}
