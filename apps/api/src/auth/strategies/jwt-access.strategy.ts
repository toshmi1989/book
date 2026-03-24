import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { UserKind } from "@prisma/client";
import { ExtractJwt, Strategy } from "passport-jwt";
import { getEnv } from "../../config/env";
import { PrismaService } from "../../prisma/prisma.service";

export type JwtAccessPayload = {
  sub: string;
  email: string;
  kind: UserKind;
};

export type RequestUser = {
  userId: string;
  email: string;
  kind: UserKind;
};

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, "jwt") {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: getEnv().JWT_ACCESS_SECRET,
    });
  }

  async validate(payload: JwtAccessPayload): Promise<RequestUser> {
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || user.deletedAt) {
      throw new UnauthorizedException();
    }
    return { userId: user.id, email: user.email, kind: user.kind };
  }
}
