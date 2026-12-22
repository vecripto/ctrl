export interface UserSummary {
  id: number;
  username: string;
  email: string;
  rolesCount: number;
}

export interface UserCreateRequest {
  username: string;
  password: string;
  email: string;
}

export interface UserUpdateRequest {
  username: string;
  email: string;
}

export interface ChangePasswordRequest {
  newPassword: string;
}
