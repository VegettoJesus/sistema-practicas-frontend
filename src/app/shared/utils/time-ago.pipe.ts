import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'timeAgo', standalone: true, pure: true })
export class TimeAgoPipe implements PipeTransform {
  transform(value: Date | string | null | undefined): string {
    if (!value) return '';
    const date = typeof value === 'string' ? new Date(value) : value;
    const diffMs = Date.now() - date.getTime();
    const mins = Math.floor(diffMs / 60_000);

    if (mins < 1)   return 'hace un momento';
    if (mins < 60)  return `hace ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `hace ${hours} h`;
    const days  = Math.floor(hours / 24);
    if (days < 30)  return `hace ${days} d`;
    return date.toLocaleDateString('es-PE');
  }
}