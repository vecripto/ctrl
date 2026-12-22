import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { DocumentType } from '../models/accionante.model';

@Injectable({ providedIn: 'root' })
export class DocumentTypeService {
  private readonly apiUrl = `${environment.apiUrl}/document-types`;

  constructor(private readonly http: HttpClient) {}

  listDocumentTypes(): Observable<DocumentType[]> {
    return this.http.get<DocumentType[]>(this.apiUrl);
  }
}
