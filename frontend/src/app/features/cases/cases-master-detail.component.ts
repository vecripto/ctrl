import { Component } from '@angular/core';

import { CaseListComponent } from './case-list/case-list.component';
import { CaseTabsComponent } from './case-tabs/case-tabs.component';

@Component({
  selector: 'app-cases-master-detail',
  standalone: true,
  imports: [CaseListComponent, CaseTabsComponent],
  templateUrl: './cases-master-detail.component.html',
  styleUrl: './cases-master-detail.component.css'
})
export class CasesMasterDetailComponent {}
