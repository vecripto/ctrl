import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { resourceHeaders } from '../http/resource-header';
import { Role } from '../models/role.model';
import { ChangePasswordRequest, UserCreateRequest, UserSummary, UserUpdateRequest } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly apiUrl = `${environment.apiUrl}/users`;

  constructor(private readonly http: HttpClient) {}

  listUsers(): Observable<UserSummary[]> {
    return this.http.get<UserSummary[]>(this.apiUrl, { headers: resourceHeaders('menu.users') });
  }

  createUser(request: UserCreateRequest): Observable<UserSummary> {
    return this.http.post<UserSummary>(this.apiUrl, request, { headers: resourceHeaders('users.create') });
  }

  updateUser(userId: number, request: UserUpdateRequest): Observable<UserSummary> {
    return this.http.put<UserSummary>(`${this.apiUrl}/${userId}`, request, { headers: resourceHeaders('users.update') });
  }

  getRoles(userId: number): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.apiUrl}/${userId}/roles`, { headers: resourceHeaders('menu.users') });
  }

  assignRole(userId: number, roleId: number): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/${userId}/roles/${roleId}`,
      {},
      { headers: resourceHeaders('users.roles.add') }
    );
  }

  removeRole(userId: number, roleId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}/roles/${roleId}`, {
      headers: resourceHeaders('users.roles.remove')
    });
  }

  changePassword(userId: number, request: ChangePasswordRequest): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${userId}/password`, request, {
      headers: resourceHeaders('users.password.change')
    });
  }
}
