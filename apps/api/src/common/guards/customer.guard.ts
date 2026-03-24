import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { UserKind } from "@prisma/client";
import type { RequestUser } from "../../auth/strategies/jwt-access.strategy";

@Injectable()
export class CustomerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{ user?: RequestUser }>();
    const user = req.user;
    if (!user || user.kind !== UserKind.CUSTOMER) {
      throw new ForbiddenException("Customer account required");
    }
    return true;
  }
}
