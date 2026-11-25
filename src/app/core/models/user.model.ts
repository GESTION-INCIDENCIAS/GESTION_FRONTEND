export interface User {
  id: number;
  nombre: string;
  email: string;
  rol: 'admin' | 'analista' | 'viewer';
}

export interface LoginResponse {
  token: string;
  user: User;
}