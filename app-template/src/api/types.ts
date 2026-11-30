/**
 * Shared API contract types - the DEFAULT assumes a typical Node.js (Express/Nest/Fastify) JSON API:
 *   success:  { success: true, message?: string, data: T }
 *   failure:  { success: false, message: string, errors?: ... }   (see src/lib/errors.ts for accepted shapes)
 *   JSON keys are camelCase.
 * If your backend differs, adapt: src/api/endpoints.ts, src/api/authApi.ts, src/api/session.ts, this file.
 */
export interface ApiResponse<T = unknown> {
  success?: boolean;
  message?: string;
  data: T;
}

export interface AuthUser {
  id: number | string;
  name: string;
  email: string;
  phone?: string | null;
  avatar?: string | null;
  role: string;
  [key: string]: unknown; // role specific extras (businessName, vehicle ...)
}

/** Normalised login/refresh result used by the app (see parseSession). */
export interface Session {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface NotificationItem {
  id: string;
  type?: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  data?: Record<string, unknown>;
}

export interface NotificationListResponse {
  success?: boolean;
  data: NotificationItem[];
  pagination: Pagination | null;
  unreadCount: number;
}

export interface NotificationQuery {
  page?: number;
  limit?: number;
  filter?: "all" | "unread";
}

export interface PageContent {
  title?: string;
  content?: string; // HTML
}
