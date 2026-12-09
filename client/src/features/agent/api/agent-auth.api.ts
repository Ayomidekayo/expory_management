import type { AuthResponse, LoginDto, RegisterExporterDto } from "../../../api/auth/auth.api";
import api from "../../../lib/axios";


interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export type RegisterAgentDto = RegisterExporterDto;

/** Public Agent registration. The server assigns Role.AGENT; never send a role from the browser. */
export async function registerAgent(
  payload: RegisterAgentDto,
): Promise<ApiResponse<AuthResponse>> {
  const response = await api.post<ApiResponse<AuthResponse>>(
    "/auth/register/agent",
    {
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      ...(payload.phone?.trim() ? { phone: payload.phone.trim() } : {}),
    },
  );

  return response.data;
}

/** Agent-only login. The API rejects accounts that are not assigned Role.AGENT. */
export async function loginAgent(
  payload: LoginDto,
): Promise<AuthResponse> {
  const response = await api.post<ApiResponse<AuthResponse>>(
    "/auth/login/agent",
    {
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    },
  );

  return response.data.data;
}
