export interface AuthLinkRow {
  id: string;
  code: string;
  userId: string;
  createdAt: string;
}

export interface CreateAuthLinkData {
  code: string;
  userId: string;
}

export interface AuthLinksRepository {
  findByCode(code: string): Promise<AuthLinkRow | null>;
  create(data: CreateAuthLinkData): Promise<void>;
  delete(id: string): Promise<void>;
}
