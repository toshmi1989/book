import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CustomersService } from "../customers/customers.service";
import type { CreateChildDto } from "./dto/create-child.dto";
import type { UpdateChildDto } from "./dto/update-child.dto";

@Injectable()
export class ChildrenService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly customers: CustomersService,
  ) {}

  async list(userId: string) {
    const profile = await this.customers.requireCustomerProfile(userId);
    const rows = await this.prisma.childProfile.findMany({
      where: { customerProfileId: profile.id, deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((c) => ({
      id: c.id,
      displayName: c.displayName,
      dateOfBirth: c.dateOfBirth,
      ageYears: c.ageYears,
      createdAt: c.createdAt,
    }));
  }

  async create(userId: string, dto: CreateChildDto) {
    const profile = await this.customers.requireCustomerProfile(userId);
    const child = await this.prisma.childProfile.create({
      data: {
        customerProfileId: profile.id,
        displayName: dto.displayName,
        dateOfBirth: dto.dateOfBirth ?? null,
        ageYears: dto.ageYears ?? null,
      },
    });
    return {
      id: child.id,
      displayName: child.displayName,
      dateOfBirth: child.dateOfBirth,
      ageYears: child.ageYears,
      createdAt: child.createdAt,
    };
  }

  async getOne(userId: string, childId: string) {
    const profile = await this.customers.requireCustomerProfile(userId);
    const child = await this.prisma.childProfile.findFirst({
      where: { id: childId, customerProfileId: profile.id, deletedAt: null },
    });
    if (!child) throw new NotFoundException("Child not found");
    return {
      id: child.id,
      displayName: child.displayName,
      dateOfBirth: child.dateOfBirth,
      ageYears: child.ageYears,
      createdAt: child.createdAt,
    };
  }

  async update(userId: string, childId: string, dto: UpdateChildDto) {
    const profile = await this.customers.requireCustomerProfile(userId);
    const existing = await this.prisma.childProfile.findFirst({
      where: { id: childId, customerProfileId: profile.id, deletedAt: null },
    });
    if (!existing) throw new NotFoundException("Child not found");
    const child = await this.prisma.childProfile.update({
      where: { id: childId },
      data: {
        displayName: dto.displayName ?? undefined,
        dateOfBirth: dto.dateOfBirth,
        ageYears: dto.ageYears,
      },
    });
    return {
      id: child.id,
      displayName: child.displayName,
      dateOfBirth: child.dateOfBirth,
      ageYears: child.ageYears,
      createdAt: child.createdAt,
    };
  }
}
