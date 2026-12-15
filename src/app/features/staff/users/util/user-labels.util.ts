import { GENDER_OPTIONS } from '../data-access/user.model';
export { roleColor, roleLabel } from '@shared/util';

export function genderLabel(g?: string | null): string {
  return GENDER_OPTIONS.find(x => x.value === g)?.label ?? g ?? '—';
}