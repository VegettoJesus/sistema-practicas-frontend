import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';
import { Role, RoleDTO, RolePayload } from './role.model';
import { toRoleModel, toRoleDTO } from '../util/role.mapper';

@Injectable({ providedIn: 'root' })
export class RolesApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/roles`;

  async list(): Promise<Role[]> {
    const dtos = await firstValueFrom(this.http.get<RoleDTO[]>(this.apiUrl));
    return dtos.map(toRoleModel);
  }

  async listStaff(): Promise<Role[]> {
    const dtos = await firstValueFrom(this.http.get<RoleDTO[]>(`${this.apiUrl}/staff`));
    return dtos.map(toRoleModel);
  }

  async getById(id: string): Promise<Role> {
    const dto = await firstValueFrom(this.http.get<RoleDTO>(`${this.apiUrl}/${id}`));
    return toRoleModel(dto);
  }

  async create(payload: RolePayload): Promise<Role> {
    const dto = await firstValueFrom(
      this.http.post<RoleDTO>(this.apiUrl, toRoleDTO(payload))
    );
    return toRoleModel(dto);
  }

  async update(id: string, payload: RolePayload): Promise<Role> {
    const dto = await firstValueFrom(
      this.http.put<RoleDTO>(`${this.apiUrl}/${id}`, toRoleDTO(payload))
    );
    return toRoleModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}