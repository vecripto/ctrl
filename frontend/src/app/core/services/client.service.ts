import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { resourceHeaders } from '../http/resource-header';
import { Client, ClientRequest } from '../models/client.model';

@Injectable({ providedIn: 'root' })
export class ClientService {
  private readonly apiUrl = `${environment.apiUrl}/clients`;

  constructor(private readonly http: HttpClient) {}

  listClients(): Observable<Client[]> {
    return this.http.get<Client[]>(this.apiUrl, { headers: resourceHeaders('menu.clients') });
  }

  createClient(request: ClientRequest): Observable<Client> {
    return this.http.post<Client>(this.apiUrl, request, { headers: resourceHeaders('clients.create') });
  }

  updateClient(clientId: number, request: ClientRequest): Observable<Client> {
    return this.http.put<Client>(`${this.apiUrl}/${clientId}`, request, {
      headers: resourceHeaders('clients.update')
    });
  }

  deleteClient(clientId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${clientId}`, { headers: resourceHeaders('clients.delete') });
  }
}
