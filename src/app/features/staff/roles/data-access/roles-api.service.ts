import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Role, RoleDTO, RolePayload } from './role.model';
import { toRoleModel, toRoleDTO } from '../util/role.mapper';

@Injectable({ providedIn: 'root' })
export class RolesApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/roles';

  list(): Observable<Role[]> {
    return this.http.get<RoleDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toRoleModel)));
  }

  listStaff(): Observable<Role[]> {
    return this.http.get<RoleDTO[]>(`${this.apiUrl}/staff`)
      .pipe(map(dtos => dtos.map(toRoleModel)));
  }

  getById(id: string): Observable<Role> {
    return this.http.get<RoleDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toRoleModel));
  }

  create(payload: RolePayload): Observable<Role> {
    return this.http.post<RoleDTO>(this.apiUrl, toRoleDTO(payload))
      .pipe(map(toRoleModel));
  }

  update(id: string, payload: RolePayload): Observable<Role> {
    return this.http.put<RoleDTO>(`${this.apiUrl}/${id}`, toRoleDTO(payload))
      .pipe(map(toRoleModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}