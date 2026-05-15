import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { prisma } from '@giapha/db';
import { JwtPayload } from '../auth/jwt.service';

/**
 * Ghi AuditLog cho mọi route mutation (POST/PUT/PATCH/DELETE).
 *
 * Gia phả tranh chấp được — phải biết AI nào / cụ nào / hậu duệ nào đã thêm
 * một liên kết "cha của X là Y" vào năm nào, vì sao. Append-only.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly log = new Logger(AuditInterceptor.name);

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = ctx.switchToHttp().getRequest<{
      method: string;
      url: string;
      user?: JwtPayload;
      ip?: string;
      body?: unknown;
    }>();

    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      return next.handle();
    }

    return next.handle().pipe(
      tap({
        next: async (result) => {
          if (!req.user) return;
          try {
            await prisma.auditLog.create({
              data: {
                councilId: req.user.councilId,
                actorUserId: req.user.sub,
                actorIp: req.ip ?? null,
                action: `${ctx.getClass().name}.${ctx.getHandler().name}`,
                entityType: ctx.getClass().name.replace(/Controller$/, '').toLowerCase(),
                entityId: extractEntityId(result) ?? 'unknown',
                after: result as never,
              },
            });
          } catch (e) {
            this.log.error({ err: e }, 'audit write failed');
          }
        },
      }),
    );
  }
}

function extractEntityId(result: unknown): string | null {
  if (result && typeof result === 'object' && 'id' in result) {
    return String((result as { id: unknown }).id);
  }
  return null;
}
