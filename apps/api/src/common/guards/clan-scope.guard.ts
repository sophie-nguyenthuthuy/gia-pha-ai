import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { JwtPayload } from '../auth/jwt.service';

/**
 * Mỗi request chạm vào dữ liệu một dòng họ phải thuộc đúng `councilId` trong
 * JWT. Đây là lớp phòng thủ thứ hai sau Postgres RLS.
 *
 * URL nào có `:councilId` hoặc `?councilId=` đều được kiểm tra. Các handler
 * dùng `@Tenant()` decorator (xem decorators/tenant.decorator.ts) để lấy ra.
 */
@Injectable()
export class ClanScopeGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest<{
      user?: JwtPayload;
      params: Record<string, string>;
      query: Record<string, string>;
    }>();

    const claim = req.user?.councilId;
    if (!claim) return true; // public route; JwtAuthGuard sẽ chặn nếu cần

    const requested = req.params['councilId'] ?? req.query['councilId'];
    if (requested && requested !== claim) {
      throw new ForbiddenException('Cross-clan access denied');
    }
    return true;
  }
}
