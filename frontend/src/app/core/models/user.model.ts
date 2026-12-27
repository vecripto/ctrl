export interface UserSummary {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  rolesCount: number;
}

export interface UserCreateRequest {
  username: string;
  firstName: string;
  lastName: string;
  password: string;
  email: string;
}

export interface UserUpdateRequest {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface ChangePasswordRequest {
  newPassword: string;
}
