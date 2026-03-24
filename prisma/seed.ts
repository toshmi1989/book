import { PrismaClient, StoryLifecycleStatus, UserKind } from "@prisma/client";
import * as argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  const roleNames = ["super_admin", "admin", "ops", "support", "editor"] as const;
  const roles: Record<(typeof roleNames)[number], { id: string }> = {} as never;
  for (const name of roleNames) {
    roles[name] = await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `Role: ${name}` },
    });
  }

  const hash = (p: string) => argon2.hash(p);

  const superAdmin = await prisma.user.upsert({
    where: { email: "superadmin@local.dev" },
    update: {},
    create: {
      email: "superadmin@local.dev",
      passwordHash: await hash("SuperAdminDev123!"),
      kind: UserKind.STAFF,
    },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: superAdmin.id, roleId: roles.super_admin.id } },
    update: {},
    create: { userId: superAdmin.id, roleId: roles.super_admin.id },
  });

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@local.dev" },
    update: {},
    create: {
      email: "admin@local.dev",
      passwordHash: await hash("AdminDev123!"),
      kind: UserKind.STAFF,
    },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: roles.admin.id } },
    update: {},
    create: { userId: adminUser.id, roleId: roles.admin.id },
  });

  const customerSeeds = [
    { email: "parent1@local.dev", name: "Alex Parent" },
    { email: "parent2@local.dev", name: "Jordan Parent" },
    { email: "parent3@local.dev", name: "Sam Parent" },
  ] as const;
  for (const c of customerSeeds) {
    await prisma.user.upsert({
      where: { email: c.email },
      update: {},
      create: {
        email: c.email,
        passwordHash: await hash("CustomerDev123!"),
        kind: UserKind.CUSTOMER,
        customerProfile: { create: { fullName: c.name } },
      },
    });
  }

  await prisma.featureFlag.upsert({
    where: { key: "hero_preview_v2" },
    update: {},
    create: { key: "hero_preview_v2", enabled: false },
  });

  await prisma.siteSetting.upsert({
    where: { key: "retention_days" },
    update: {},
    create: { key: "retention_days", value: { days: 365 } },
  });

  const theme = await prisma.storyTheme.upsert({
    where: { slug: "adventure" },
    update: {},
    create: { slug: "adventure", name: "Adventure" },
  });

  const storyDefs = [
    { slug: "star-explorer", title: "Star Explorer", price: 2999 },
    { slug: "forest-whispers", title: "Forest Whispers", price: 3199 },
    { slug: "ocean-light", title: "Ocean Light", price: 2799 },
  ] as const;

  for (const s of storyDefs) {
    const existing = await prisma.storyTemplate.findUnique({ where: { slug: s.slug } });
    if (existing) continue;

    const template = await prisma.storyTemplate.create({
      data: {
        slug: s.slug,
        title: s.title,
        description: "Sample template for local development.",
        status: StoryLifecycleStatus.PUBLISHED,
        themeId: theme.id,
        ageMin: 3,
        ageMax: 8,
        basePriceCents: s.price,
        currency: "USD",
      },
    });
    const version = await prisma.storyTemplateVersion.create({
      data: {
        storyTemplateId: template.id,
        version: 1,
        label: "v1",
        publishedAt: new Date(),
      },
    });
    await prisma.storyPageTemplate.createMany({
      data: [
        {
          versionId: version.id,
          pageIndex: 0,
          textTemplate: "Once upon a time, {{childName}} began an adventure.",
          placeholders: { childName: true },
        },
        {
          versionId: version.id,
          pageIndex: 1,
          textTemplate: "{{childName}} took a brave step forward.",
          placeholders: { childName: true },
        },
      ],
    });
    await prisma.storyTemplate.update({
      where: { id: template.id },
      data: { publishedVersionId: version.id },
    });
  }

  await prisma.sceneMaster.upsert({
    where: { slug: "forest-path" },
    update: {},
    create: {
      slug: "forest-path",
      title: "Forest path base scene",
      promptTemplate: "Premium storybook painting, forest path, soft light, no text.",
    },
  });

  // eslint-disable-next-line no-console
  console.log("Seed completed: roles, staff, customers, stories, flags, settings.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
