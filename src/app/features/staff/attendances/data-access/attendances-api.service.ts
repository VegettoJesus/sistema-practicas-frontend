import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import { Attendance, AttendanceDTO, AttendancePayload } from './attendance.model';
import { toAttendanceModel, toAttendanceDTO } from '../util/attendance.mapper';

@Injectable({ providedIn: 'root' })
export class AttendancesApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/asistencias`;

  async list(): Promise<Attendance[]> {
    const dtos = await firstValueFrom(this.http.get<AttendanceDTO[]>(this.apiUrl));
    return dtos.map(toAttendanceModel);
  }

  async getById(id: string): Promise<Attendance> {
    const dto = await firstValueFrom(this.http.get<AttendanceDTO>(`${this.apiUrl}/${id}`));
    return toAttendanceModel(dto);
  }

  async create(payload: AttendancePayload): Promise<Attendance> {
    const dto = await firstValueFrom(
      this.http.post<AttendanceDTO>(this.apiUrl, toAttendanceDTO(payload))
    );
    return toAttendanceModel(dto);
  }

  async update(id: string, payload: AttendancePayload): Promise<Attendance> {
    const dto = await firstValueFrom(
      this.http.put<AttendanceDTO>(`${this.apiUrl}/${id}`, toAttendanceDTO(payload))
    );
    return toAttendanceModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}