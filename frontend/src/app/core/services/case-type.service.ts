import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { resourceHeaders } from '../http/resource-header';
import { CaseTypeOption, CaseTypeRequest } from '../models/case.model';

@Injectable({ providedIn: 'root' })
export class CaseTypeService {
  private readonly apiUrl = `${environment.apiUrl}/case-types`;

  constructor(private readonly http: HttpClient) {}

  listCaseTypes(): Observable<CaseTypeOption[]> {
    return this.http.get<CaseTypeOption[]>(this.apiUrl);
  }

  createCaseType(request: CaseTypeRequest): Observable<CaseTypeOption> {
    return this.http.post<CaseTypeOption>(this.apiUrl, request, { headers: resourceHeaders('case-types.create') });
  }

  updateCaseType(caseTypeId: number, request: CaseTypeRequest): Observable<CaseTypeOption> {
    return this.http.put<CaseTypeOption>(`${this.apiUrl}/${caseTypeId}`, request, {
      headers: resourceHeaders('case-types.update')
    });
  }

  deleteCaseType(caseTypeId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${caseTypeId}`, { headers: resourceHeaders('case-types.delete') });
  }
}
