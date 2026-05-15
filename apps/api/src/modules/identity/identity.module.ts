import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { IdentityController } from './identity.controller';
import { IdentityService } from './identity.service';
import { TokenService } from '../../common/auth/jwt.service';

@Module({
  imports: [JwtModule.register({})],
  controllers: [IdentityController],
  providers: [IdentityService, TokenService],
  exports: [TokenService],
})
export class IdentityModule {}
