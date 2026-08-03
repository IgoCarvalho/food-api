import type { userRole } from "@/shared/database/schema/users";

export type UserRole = (typeof userRole)[number];

export interface UserRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserData {
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
}

export interface UsersRepository {
  findById(id: string): Promise<UserRow | null>;
  findByEmail(email: string): Promise<UserRow | null>;
  create(data: CreateUserData): Promise<UserRow>;
}
