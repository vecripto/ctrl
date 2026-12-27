import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { resourceHeaders } from '../http/resource-header';
import { Claimant, ClaimantRequest } from '../models/claimant.model';
import { LegalCase } from '../models/case.model';

@Injectable({ providedIn: 'root' })
export class ClaimantService {
  private readonly apiUrl = `${environment.apiUrl}/claimants`;

  constructor(private readonly http: HttpClient) {}

  listClaimants(): Observable<Claimant[]> {
    return this.http.get<Claimant[]>(this.apiUrl, { headers: resourceHeaders('menu.claimants') });
  }

  getClaimant(claimantId: number): Observable<Claimant> {
    return this.http.get<Claimant>(`${this.apiUrl}/${claimantId}`, { headers: resourceHeaders('menu.claimants') });
  }

  createClaimant(request: ClaimantRequest): Observable<Claimant> {
    return this.http.post<Claimant>(this.apiUrl, request, { headers: resourceHeaders('claimants.create') });
  }

  updateClaimant(claimantId: number, request: ClaimantRequest): Observable<Claimant> {
    return this.http.put<Claimant>(`${this.apiUrl}/${claimantId}`, request, {
      headers: resourceHeaders('claimants.update')
    });
  }

  deleteClaimant(claimantId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${claimantId}`, { headers: resourceHeaders('claimants.delete') });
  }

  getCases(claimantId: number): Observable<LegalCase[]> {
    return this.http.get<LegalCase[]>(`${this.apiUrl}/${claimantId}/cases`, { headers: resourceHeaders('menu.claimants') });
  }
}
