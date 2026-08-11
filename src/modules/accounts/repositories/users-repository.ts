export type UserRole = "manager" | "customer";

export interface UserRow {
  id: string;
  fullname: string;
  username: string;
  password: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface CreateUserData {
  id?: string;
  fullname: string;
  username: string;
  password: string;
  email?: string | null;
  phone?: string | null;
  role: UserRole;
}

export interface UsersRepository {
  findById(id: string): Promise<UserRow | null>;
  findByUsername(username: string): Promise<UserRow | null>;
  create(data: CreateUserData): Promise<UserRow>;
}
