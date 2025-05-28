export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
  confirmPassword?: string;
}

export interface ResetPasswordDto {

  token: string;
  password: string;
}