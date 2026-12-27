export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  firstName: string;
  lastName: string;
  password: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  username: string;
}

export interface MeResponse {
  username: string;
  resourceKeys: string[];
}

export interface SetupStatusResponse {
  needsSetup: boolean;
}
