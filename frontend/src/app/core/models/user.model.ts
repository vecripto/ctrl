export interface UserSummary {
  id: number;
  username: string;
  email: string;
  rolesCount: number;
}

export interface ChangePasswordRequest {
  newPassword: string;
}
