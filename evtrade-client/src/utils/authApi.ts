import { post } from './api';

export type LoginDto = { email: string; password: string };
export type RegisterDto = { fullName: string; email: string; password: string; phoneNumber: string };

export async function loginApi(dto: LoginDto) {
  return post<any>('api/auth/login', dto);
}

export async function registerApi(dto: RegisterDto) {
  return post<any>('api/auth/register', dto);
}

export default { loginApi, registerApi };
