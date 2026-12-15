import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { User, UserDTO, UserPayload } from './user.model';
import { toUserModel, toUserDTO } from '../util/user.mapper';

@Injectable({ providedIn: 'root' })
export class UsersApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/usuarios';

  list(): Observable<User[]> {
    return this.http.get<UserDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toUserModel)));
  }

  getById(id: string): Observable<User> {
    return this.http.get<UserDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toUserModel));
  }

  create(payload: UserPayload): Observable<User> {
    return this.http.post<UserDTO>(this.apiUrl, toUserDTO(payload))
      .pipe(map(toUserModel));
  }

  update(id: string, payload: UserPayload): Observable<User> {
    return this.http.put<UserDTO>(`${this.apiUrl}/${id}`, toUserDTO(payload))
      .pipe(map(toUserModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}