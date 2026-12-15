import type { LoginRequest } from '../data-access';


export function buildCredentials(email: string, password: string): LoginRequest {
  return { email: email.trim(), password };
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}