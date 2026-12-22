import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { resourceHeaders } from '../http/resource-header';
import { Resource, Role, RoleRequest } from '../models/role.model';

@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly apiUrl = `${environment.apiUrl}/roles`;

  constructor(private readonly http: HttpClient) {}

  listRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(this.apiUrl);
  }

  createRole(request: RoleRequest): Observable<Role> {
    return this.http.post<Role>(this.apiUrl, request, { headers: resourceHeaders('roles.create') });
  }

  updateRole(roleId: number, request: RoleRequest): Observable<Role> {
    return this.http.put<Role>(`${this.apiUrl}/${roleId}`, request, { headers: resourceHeaders('roles.update') });
  }

  getResources(roleId: number): Observable<Resource[]> {
    return this.http.get<Resource[]>(`${this.apiUrl}/${roleId}/resources`, { headers: resourceHeaders('menu.roles') });
  }

  assignResource(roleId: number, resourceId: number): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/${roleId}/resources/${resourceId}`,
      {},
      { headers: resourceHeaders('roles.access.add') }
    );
  }

  removeResource(roleId: number, resourceId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${roleId}/resources/${resourceId}`, {
      headers: resourceHeaders('roles.access.remove')
    });
  }
}
