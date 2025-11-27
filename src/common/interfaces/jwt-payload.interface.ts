import { Role } from '@common/constants/roles.constant';
import { Permission } from '@common/constants/permissions.constant';

/**
 * JWT token payload structure
 */
export interface JwtPayload {
  sub: string; // User ID
  email: string;
  role: Role;
  permissions: Permission[];
  iat?: number; // Issued at
  exp?: number; // Expiration
  jti?: string; // JWT ID for token tracking/revocation
}

/**
 * Refresh token payload
 */
export interface RefreshTokenPayload {
  sub: string;
  jti: string;
  iat?: number;
  exp?: number;
}

/**
 * Token response structure
 */
export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
}
