export interface SessionRow {
  id: string;
  userId: string;
  restaurantId: string | null;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

export interface CreateSessionData {
  userId: string;
  restaurantId?: string | null;
  expiresAt: Date;
}

export interface SessionsRepository {
  create(data: CreateSessionData): Promise<SessionRow>;
  findById(id: string): Promise<SessionRow | null>;
  revoke(id: string): Promise<void>;
  revokeAllForUser(userId: string): Promise<void>;
}
