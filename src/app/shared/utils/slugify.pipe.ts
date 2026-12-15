import { Pipe, PipeTransform } from '@angular/core';

export function slugify(value: string | null | undefined): string {
  if (!value) return '';
  return value
    .normalize('NFD')                       
    .replace(/[\u0300-\u036f]/g, '')        
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')            
    .replace(/^-+|-+$/g, '')                
    .substring(0, 80);                     
}

@Pipe({
  name: 'slugify',
  standalone: true
})
export class SlugifyPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return slugify(value);
  }
}