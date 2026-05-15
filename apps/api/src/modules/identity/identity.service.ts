import { Injectable, UnauthorizedException } from '@nestjs/common';
import { prisma } from '@giapha/db';
import { TokenService } from '../../common/auth/jwt.service';
import * as argon2 from 'argon2';
import { createHash, randomBytes } from 'node:crypto';

type LoginInput = { councilSlug: string; email?: string; phone?: string; password: string };

@Injectable()
export class IdentityService {
  constructor(private readonly tokens: TokenService) {}

  async login(dto: LoginInput) {
    const council = await prisma.clanCouncil.findUnique({ where: { slug: dto.councilSlug } });
    if (!council) throw new UnauthorizedException('Invalid credentials');

    const user = await prisma.user.findFirst({
      where: {
        councilId: council.id,
        ...(dto.email ? { email: dto.email } : {}),
        ...(dto.phone ? { phone: dto.phone } : {}),
      },
    });
    if (!user?.passwordHash) throw new UnauthorizedException('Invalid credentials');

    const ok = await argon2.verify(user.passwordHash, dto.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    return this.issueTokens(user.id, council.id, user.role);
  }

  async refresh(refreshToken: string) {
    let payload;
    try {
      payload = this.tokens.verifyRefresh(refreshToken);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const hash = sha256(refreshToken);
    const session = await prisma.session.findFirst({
      where: { userId: payload.sub, refreshHash: hash, revokedAt: null },
    });
    if (!session || session.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired or revoked');
    }
    // Rotation
    await prisma.session.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
    return this.issueTokens(payload.sub, payload.councilId, payload.role);
  }

  async logout(refreshToken: string): Promise<void> {
    const hash = sha256(refreshToken);
    await prisma.session.updateMany({ where: { refreshHash: hash }, data: { revokedAt: new Date() } });
  }

  private async issueTokens(userId: string, councilId: string, role: string) {
    const payload = { sub: userId, councilId, role };
    const accessToken = this.tokens.signAccess(payload);
    const refreshToken = this.tokens.signRefresh(payload);

    const ttl = Number(process.env.JWT_REFRESH_TTL ?? 2_592_000);
    await prisma.session.create({
      data: {
        userId,
        refreshHash: sha256(refreshToken),
        expiresAt: new Date(Date.now() + ttl * 1000),
      },
    });

    return { accessToken, refreshToken, tokenType: 'Bearer' };
  }
}

function sha256(s: string): string {
  return createHash('sha256').update(s).digest('hex');
}

// Just to keep `randomBytes` in the import graph if needed for future CSRF tokens.
void randomBytes;
