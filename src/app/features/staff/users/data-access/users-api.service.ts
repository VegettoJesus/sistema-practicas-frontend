import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';
import { User, UserDTO, UserPayload } from './user.model';
import { toUserModel, toUserDTO } from '../util/user.mapper';

@Injectable({ providedIn: 'root' })
export class UsersApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/usuarios`;

  async list(): Promise<User[]> {
    const dtos = await firstValueFrom(this.http.get<UserDTO[]>(this.apiUrl));
    return dtos.map(toUserModel);
  }

  async getById(id: string): Promise<User> {
    const dto = await firstValueFrom(this.http.get<UserDTO>(`${this.apiUrl}/${id}`));
    return toUserModel(dto);
  }

  async create(payload: UserPayload): Promise<User> {
    const dto = await firstValueFrom(
      this.http.post<UserDTO>(this.apiUrl, toUserDTO(payload))
    );
    return toUserModel(dto);
  }

  async update(id: string, payload: UserPayload): Promise<User> {
    const dto = await firstValueFrom(
      this.http.put<UserDTO>(`${this.apiUrl}/${id}`, toUserDTO(payload))
    );
    return toUserModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}