import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Attendance, AttendanceDTO, AttendancePayload } from './attendance.model';
import { toAttendanceModel, toAttendanceDTO } from '../util/attendance.mapper';

@Injectable({ providedIn: 'root' })
export class AttendancesApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/asistencias';

  list(): Observable<Attendance[]> {
    return this.http.get<AttendanceDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toAttendanceModel)));
  }

  getById(id: string): Observable<Attendance> {
    return this.http.get<AttendanceDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toAttendanceModel));
  }

  create(payload: AttendancePayload): Observable<Attendance> {
    return this.http.post<AttendanceDTO>(this.apiUrl, toAttendanceDTO(payload))
      .pipe(map(toAttendanceModel));
  }

  update(id: string, payload: AttendancePayload): Observable<Attendance> {
    return this.http.put<AttendanceDTO>(`${this.apiUrl}/${id}`, toAttendanceDTO(payload))
      .pipe(map(toAttendanceModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}