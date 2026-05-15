import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { JwtPayload } from './auth/jwt.service';

/** `@CurrentUser()` — inject JWT payload. */
export const CurrentUser = createParamDecorator((_, ctx: ExecutionContext): JwtPayload | undefined => {
  return ctx.switchToHttp().getRequest<{ user?: JwtPayload }>().user;
});

/** `@Tenant()` — inject the councilId from JWT (multi-clan tenant). */
export const Tenant = createParamDecorator((_, ctx: ExecutionContext): string => {
  const user = ctx.switchToHttp().getRequest<{ user?: JwtPayload }>().user;
  if (!user?.councilId) throw new Error('Tenant() used on a route without auth');
  return user.councilId;
});

/** `@Roles('TRUONG_HO', 'COUNCIL')` — checked by RolesGuard. */
export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
