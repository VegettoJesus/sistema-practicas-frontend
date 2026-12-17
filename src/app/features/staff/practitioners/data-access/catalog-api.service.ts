import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';
import { CatalogItem, UsuarioSummary } from './catalog.model';

@Injectable({ providedIn: 'root' })
export class CatalogApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  async getUniversidades(): Promise<CatalogItem[]> {
    return firstValueFrom(this.http.get<CatalogItem[]>(`${this.base}/universidades`));
  }

  async getCarreras(): Promise<CatalogItem[]> {
    return firstValueFrom(this.http.get<CatalogItem[]>(`${this.base}/carreras`));
  }

  async getUsers(): Promise<UsuarioSummary[]> {
    return firstValueFrom(this.http.get<UsuarioSummary[]>(`${this.base}/usuarios`));
  }

  async getInstitutos(): Promise<CatalogItem[]> {
    return firstValueFrom(this.http.get<CatalogItem[]>(`${this.base}/institutos`));
  }
}