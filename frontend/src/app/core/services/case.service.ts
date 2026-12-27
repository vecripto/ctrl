import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { resourceHeaders } from '../http/resource-header';
import { Claimant } from '../models/claimant.model';
import { CaseProceduralStage, LegalCase, LegalCaseRequest } from '../models/case.model';
import { EditLogEntry } from '../models/edit-log.model';

@Injectable({ providedIn: 'root' })
export class CaseService {
  private readonly apiUrl = `${environment.apiUrl}/legal-cases`;

  constructor(private readonly http: HttpClient) {}

  listCases(): Observable<LegalCase[]> {
    return this.http.get<LegalCase[]>(this.apiUrl, { headers: resourceHeaders('menu.cases') });
  }

  createCase(): Observable<LegalCase> {
    return this.http.post<LegalCase>(this.apiUrl, null, { headers: resourceHeaders('cases.create') });
  }

  updateCase(caseId: number, request: LegalCaseRequest): Observable<LegalCase> {
    return this.http.put<LegalCase>(`${this.apiUrl}/${caseId}`, request, { headers: resourceHeaders('cases.update') });
  }

  deleteCase(caseId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${caseId}`, { headers: resourceHeaders('cases.delete') });
  }

  getClaimants(caseId: number): Observable<Claimant[]> {
    return this.http.get<Claimant[]>(`${this.apiUrl}/${caseId}/claimants`, { headers: resourceHeaders('menu.cases') });
  }

  assignClaimant(caseId: number, claimantId: number): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/${caseId}/claimants/${claimantId}`,
      {},
      { headers: resourceHeaders('cases.claimants.add') }
    );
  }

  removeClaimant(caseId: number, claimantId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${caseId}/claimants/${claimantId}`, {
      headers: resourceHeaders('cases.claimants.remove')
    });
  }

  getClaimantLogs(caseId: number): Observable<EditLogEntry[]> {
    return this.http.get<EditLogEntry[]>(`${this.apiUrl}/${caseId}/claimants/logs`, {
      headers: resourceHeaders('menu.cases')
    });
  }

  getProceduralStages(caseId: number): Observable<CaseProceduralStage[]> {
    return this.http.get<CaseProceduralStage[]>(`${this.apiUrl}/${caseId}/procedural-stages`, {
      headers: resourceHeaders('menu.cases')
    });
  }
}
