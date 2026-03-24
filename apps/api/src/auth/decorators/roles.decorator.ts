import { SetMetadata } from "@nestjs/common";

export const ROLES_KEY = "roles";

/** Require at least one of these role names (see seed). */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
