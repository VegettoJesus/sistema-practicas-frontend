import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CatalogItem, UsuarioSummary } from './catalog.model';

@Injectable({ providedIn: 'root' })
export class CatalogApiService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8080/api';

  getUniversidades(): Observable<CatalogItem[]> {
    return this.http.get<CatalogItem[]>(`${this.base}/universidades`);
  }

  getCarreras(): Observable<CatalogItem[]> {
    return this.http.get<CatalogItem[]>(`${this.base}/carreras`);
  }

  getUsers(): Observable<UsuarioSummary[]> {
    return this.http.get<UsuarioSummary[]>(`${this.base}/usuarios`);
  }

  getInstitutos(): Observable<CatalogItem[]> {
    return this.http.get<CatalogItem[]>(`${this.base}/institutos`);
  }
}