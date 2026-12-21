import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Resource } from '../models/role.model';

@Injectable({ providedIn: 'root' })
export class ResourceService {
  private readonly apiUrl = `${environment.apiUrl}/resources`;

  constructor(private readonly http: HttpClient) {}

  listResources(): Observable<Resource[]> {
    return this.http.get<Resource[]>(this.apiUrl);
  }
}
