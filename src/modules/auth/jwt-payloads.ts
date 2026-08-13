export interface AccessTokenPayload {
  sub: string;
  restaurantId?: string;
  type: "access";
  exp: number;
}

export interface RefreshTokenPayload {
  sub: string;
  restaurantId?: string;
  type: "refresh";
  jti: string;
  exp: number;
}
