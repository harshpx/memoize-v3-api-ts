import type { CookieOptions } from "hono/utils/cookie";
import type { Role, VerificationType, EventType, EventRepeat, ChatType } from "./enums";

export type { Role, VerificationType, EventType, EventRepeat, ChatType };
import type { Env } from "hono";

export interface AppEnv extends Env {
  Variables: {
    userId?: string;
    userRole?: Role;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: Date;
}

export interface ErrorResponse extends ApiResponse<string> {
  success: false;
}

export interface AuthResponse {
  accessToken?: string;
  refreshToken?: string;
  userId?: string;
  role?: string;
}

export interface Cookie {
  name: string;
  value: string;
  opt?: CookieOptions;
}

export interface UserInfo {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl?: string;
  role: Role;
}

export interface AccessTokenData {
  userId: string;
  role: Role;
}

export interface Page<T> {
  content: T[]; // content
  empty: boolean; // is page empty
  first: boolean; // is first page
  last: boolean; // is last page
  number: number; // page number
  numberOfElements: number; // number of elements inside
  size: number; // max size per page
  totalElements: number; // total number of elements
  totalPages: number; // total number of pages
}

export interface PageRequest {
  pageNumber?: number;
  pageSize?: number;
  deleted?: boolean;
  archived?: boolean;
}

export interface Note {
  id: string;
  content: string;
  preview: string;
  createdAt: Date;
  updatedAt: Date;
  isArchived?: boolean | null;
  isDeleted?: boolean | null;
  deletedAt?: Date | null;
}

export interface Event {
  id: string;
  title: string;
  description?: string | null;
  location?: string | null;
  start: Date;
  end: Date;
  eventType: EventType;
  eventRepeat: EventRepeat;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  isDeleted?: boolean | null;
  deletedAt?: Date | null;
}

export interface EventModifyRequest {
  title: string;
  description?: string | null;
  location?: string | null;
  start: string;
  end: string;
  eventType: EventType;
  eventRepeat: EventRepeat;
}

export interface EventsByDate {
  date: string;
  events: Event[];
}

export interface Conversation {
  id: string;
  userId: string;
  name: string;
  isProperName: boolean;
  isNew: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Chat {
  id: string;
  conversationId: string;
  content: string;
  type: ChatType;
  createdAt: Date;
}

export interface PasswordResetRequest {
  email: string;
  verificationCode: string;
  newPassword: string;
}

export interface VerificationCodeCheckRequest {
  email: string;
  verificationCode: string;
}
