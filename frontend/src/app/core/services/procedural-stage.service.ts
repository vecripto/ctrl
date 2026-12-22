import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { resourceHeaders } from '../http/resource-header';
import { ProceduralStage, ProceduralStageRequest } from '../models/procedural-stage.model';

@Injectable({ providedIn: 'root' })
export class ProceduralStageService {
  private readonly apiUrl = `${environment.apiUrl}/procedural-stages`;

  constructor(private readonly http: HttpClient) {}

  listStages(caseTypeId: number): Observable<ProceduralStage[]> {
    const params = new HttpParams().set('caseTypeId', caseTypeId);
    return this.http.get<ProceduralStage[]>(this.apiUrl, {
      params,
      headers: resourceHeaders('menu.procedural-stages')
    });
  }

  createStage(request: ProceduralStageRequest): Observable<ProceduralStage> {
    return this.http.post<ProceduralStage>(this.apiUrl, request, {
      headers: resourceHeaders('procedural-stages.create')
    });
  }

  updateStage(stageId: number, request: ProceduralStageRequest): Observable<ProceduralStage> {
    return this.http.put<ProceduralStage>(`${this.apiUrl}/${stageId}`, request, {
      headers: resourceHeaders('procedural-stages.update')
    });
  }

  deleteStage(stageId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${stageId}`, {
      headers: resourceHeaders('procedural-stages.delete')
    });
  }
}
