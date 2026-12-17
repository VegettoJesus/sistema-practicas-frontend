import { Injectable } from '@angular/core';
import { environment } from '@env';

@Injectable({ providedIn: 'root' })
export class DashboardApiService {
  readonly baseUrl = environment.apiUrl;
}