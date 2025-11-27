import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from '@common/interfaces/jwt-payload.interface';

/**
 * JWT Strategy for Passport
 * Validates JWT tokens and extracts user payload
 *
 * Features:
 * - Bearer token extraction from Authorization header
 * - Token expiration validation
 * - Payload transformation
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.secret'),
      algorithms: ['HS256'],
    });
  }

  /**
   * Validate and transform JWT payload
   * This method is called after token verification succeeds
   */
  async validate(payload: JwtPayload): Promise<JwtPayload> {
    if (!payload.sub || !payload.email) {
      throw new UnauthorizedException({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Invalid token payload',
        code: 'INVALID_TOKEN_PAYLOAD',
      });
    }

    // Return the payload to be attached to request.user
    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      permissions: payload.permissions,
      iat: payload.iat,
      exp: payload.exp,
      jti: payload.jti,
    };
  }
}
