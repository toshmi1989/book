import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async requireCustomerProfile(userId: string) {
    const profile = await this.prisma.customerProfile.findUnique({
      where: { userId },
    });
    if (!profile || profile.deletedAt) {
      throw new ForbiddenException("Customer profile not found");
    }
    return profile;
  }

  async requireChildOwnedByCustomer(customerProfileId: string, childId: string) {
    const child = await this.prisma.childProfile.findFirst({
      where: { id: childId, customerProfileId, deletedAt: null },
    });
    if (!child) {
      throw new NotFoundException("Child not found");
    }
    return child;
  }
}
