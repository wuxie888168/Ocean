import { PrismaClient, type ContentType, type ContentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function hash(password: string) {
  return bcrypt.hash(password, 10);
}

async function upsertSetting(key: string, value: unknown) {
  await prisma.setting.upsert({
    where: { key },
    update: { value: JSON.stringify(value) },
    create: { key, value: JSON.stringify(value) },
  });
}

async function main() {
  const adminPass = await hash("Admin123!");
  const editorPass = await hash("Editor123!");
  const servicePass = await hash("Service123!");
  const memberPass = await hash("Member123!");

  await prisma.user.upsert({
    where: { email: "admin@oceanmarine.example" },
    update: { passwordHash: adminPass, role: "ADMINISTRATOR", name: "Administrator" },
    create: {
      email: "admin@oceanmarine.example",
      name: "Administrator",
      passwordHash: adminPass,
      role: "ADMINISTRATOR",
    },
  });
  await prisma.user.upsert({
    where: { email: "editor@oceanmarine.example" },
    update: { passwordHash: editorPass, role: "EDITOR", name: "Editor" },
    create: {
      email: "editor@oceanmarine.example",
      name: "Editor",
      passwordHash: editorPass,
      role: "EDITOR",
    },
  });
  await prisma.user.upsert({
    where: { email: "service@oceanmarine.example" },
    update: { passwordHash: servicePass, role: "CUSTOMER_SERVICE", name: "Customer Service" },
    create: {
      email: "service@oceanmarine.example",
      name: "Customer Service",
      passwordHash: servicePass,
      role: "CUSTOMER_SERVICE",
    },
  });

  const members = [
    ["MB-0001", "Michael Santos", "michael@example.com", "ACTIVE"],
    ["MB-0002", "John Williams", "john@example.com", "ACTIVE"],
    ["MB-0003", "David Chen", "david@example.com", "DISABLED"],
    ["MB-0004", "Maria Cruz", "maria@example.com", "ACTIVE"],
    ["MB-0005", "James Miller", "james@example.com", "ACTIVE"],
  ] as const;

  for (const [code, name, email, status] of members) {
    await prisma.member.upsert({
      where: { email },
      update: { name, status, passwordHash: memberPass },
      create: { code, name, email, status, passwordHash: memberPass },
    });
  }

  const contents: Array<{
    code: string;
    slug: string;
    type: ContentType;
    status: ContentStatus;
    name: string;
    subtitle: string;
    description: string;
    spec: string;
    priceLabel: string;
    imageNote: string;
    featured?: boolean;
    zh?: { name: string; subtitle: string; description: string; spec: string };
  }> = [
    {
      code: "SHIP-001",
      slug: "ship-001",
      type: "SHIP",
      status: "PUBLISHED",
      name: "Ocean Cargo Vessel",
      subtitle: "Cargo Vessel · 2020",
      description: "适用于国际货运的多用途货船，支持租赁及出售业务咨询。",
      spec: "Length 120 m · Beam 20 m · Draft 7.5 m · 8,500 GT",
      priceLabel: "Contact for Price",
      imageNote: "船舶封面图待上传",
      featured: true,
      zh: {
        name: "远洋货船",
        subtitle: "货船 · 2020",
        description: "适用于国际货运的多用途货船，支持租赁及出售业务咨询。",
        spec: "船长 120 m · 船宽 20 m · 吃水 7.5 m · 8,500 GT",
      },
    },
    {
      code: "SHIP-002",
      slug: "ship-002",
      type: "SHIP",
      status: "DRAFT",
      name: "Offshore Support Vessel",
      subtitle: "Support Vessel · 2019",
      description: "海上工程支持船舶示例资料。",
      spec: "Length 85 m · Beam 18 m · 参数待确认",
      priceLabel: "Request a Quote",
      imageNote: "船舶封面图待上传",
    },
    {
      code: "SRV-001",
      slug: "srv-001",
      type: "SERVICE",
      status: "PUBLISHED",
      name: "Hull Repair & Maintenance",
      subtitle: "船体维修与保养",
      description: "提供船体检查、焊接维修、表面处理及维护服务。",
      spec: "Inspection · Welding · Coating · Maintenance",
      priceLabel: "Request a Quote",
      imageNote: "施工现场图待上传",
      featured: true,
      zh: {
        name: "船体维修与保养",
        subtitle: "船体维修与保养",
        description: "提供船体检查、焊接维修、表面处理及维护服务。",
        spec: "检查 · 焊接 · 涂装 · 维护",
      },
    },
    {
      code: "SRV-002",
      slug: "srv-002",
      type: "SERVICE",
      status: "PUBLISHED",
      name: "Marine Engine Service",
      subtitle: "主机及辅机维修",
      description: "主机、辅机检查、维修和零配件更换。",
      spec: "Engine inspection · Parts replacement · Testing",
      priceLabel: "Request a Quote",
      imageNote: "维修设备图待上传",
    },
    {
      code: "PRD-001",
      slug: "prd-001",
      type: "PRODUCT",
      status: "PUBLISHED",
      name: "Marine Engine Parts",
      subtitle: "发动机配件",
      description: "适用于船舶主机和辅机维护的配件产品目录。",
      spec: "Brand: OEM / Model: Multiple / Specs: To confirm",
      priceLabel: "Request a Quote",
      imageNote: "商品主图待上传",
      featured: true,
      zh: {
        name: "船舶发动机配件",
        subtitle: "发动机配件",
        description: "适用于船舶主机和辅机维护的配件产品目录。",
        spec: "品牌：OEM / 型号：多种 / 规格待确认",
      },
    },
    {
      code: "PRD-002",
      slug: "prd-002",
      type: "PRODUCT",
      status: "PENDING",
      name: "Navigation Equipment",
      subtitle: "航海导航设备",
      description: "导航、通信和监测类设备。",
      spec: "型号及参数待补充",
      priceLabel: "Request a Quote",
      imageNote: "商品主图待上传",
    },
    {
      code: "CASE-001",
      slug: "case-001",
      type: "CASE",
      status: "PUBLISHED",
      name: "Vessel Maintenance Project",
      subtitle: "Philippines · 2026",
      description: "船舶检修与维护项目示例。正式发布前补充真实施工资料。",
      spec: "Inspection · Repair · Maintenance",
      priceLabel: "项目案例",
      imageNote: "项目现场图片待上传",
    },
    {
      code: "NEWS-001",
      slug: "news-001",
      type: "NEWS",
      status: "PUBLISHED",
      name: "Ocean Marine Service Update",
      subtitle: "Company News · 2026-12-20",
      description: "公司服务动态新闻示例，待填写真实正文。",
      spec: "作者：Editorial Team · 分类：Company News",
      priceLabel: "阅读文章",
      imageNote: "新闻封面待上传",
      zh: {
        name: "Ocean Marine 服务动态",
        subtitle: "公司新闻 · 2026-12-20",
        description: "公司服务动态新闻示例，待填写真实正文。",
        spec: "作者：编辑团队 · 分类：公司新闻",
      },
    },
  ];

  for (const item of contents) {
    const saved = await prisma.content.upsert({
      where: { code: item.code },
      update: {
        slug: item.slug,
        type: item.type,
        status: item.status,
        name: item.name,
        subtitle: item.subtitle,
        description: item.description,
        spec: item.spec,
        priceLabel: item.priceLabel,
        imageNote: item.imageNote,
        featured: !!item.featured,
      },
      create: {
        code: item.code,
        slug: item.slug,
        type: item.type,
        status: item.status,
        name: item.name,
        subtitle: item.subtitle,
        description: item.description,
        spec: item.spec,
        priceLabel: item.priceLabel,
        imageNote: item.imageNote,
        featured: !!item.featured,
      },
    });
    if (item.zh) {
      await prisma.contentTranslation.upsert({
        where: { contentId_locale: { contentId: saved.id, locale: "zh-CN" } },
        update: item.zh,
        create: { contentId: saved.id, locale: "zh-CN", priceLabel: item.priceLabel, ...item.zh },
      });
    }
  }

  const inquiries = [
    ["INQ-20261220-0001", "Michael Santos", "Ocean Cargo Vessel", "SHIP-001", "michael@example.com", "NEW"],
    ["INQ-20261220-0002", "John Williams", "Hull Repair & Maintenance", "SRV-001", "john@example.com", "PROCESSING"],
    ["INQ-20261219-0003", "David Chen", "Marine Engine Parts", "PRD-001", "david@example.com", "QUOTED"],
  ] as const;

  for (const [code, name, targetName, targetCode, email, status] of inquiries) {
    const member = await prisma.member.findUnique({ where: { email } });
    await prisma.inquiry.upsert({
      where: { code },
      update: { status },
      create: {
        code,
        name,
        email,
        targetName,
        targetCode,
        message: `${targetName} inquiry`,
        memberId: member?.id,
        status,
      },
    });
  }

  await upsertSetting("site", {
    siteName: "Ocean Marine",
    brandEn: "Ocean Marine",
    subtitle: "Global Marine Solutions",
    email: "sales@oceanmarine.example",
    phone: "+63 2 8000 1234",
    whatsapp: "+63 917 000 0000",
    address: "Manila, Philippines",
    seoTitle: "Ocean Marine | Ships & Marine Services",
    about: "Ocean Marine 提供船舶租售、维修保养及船舶用品综合服务。",
  });
  await upsertSetting("homepage", {
    bannerTitle: "Your Trusted Marine Partner",
    bannerSubtitle: "Ship Sales · Marine Repair · Marine Products",
    buttonText: "Explore Our Ships",
    buttonLink: "/ships",
    featuredShip: "SHIP-001",
    featuredService: "SRV-001",
    featuredProduct: "PRD-001",
    contactBlock: "Manila · Email · WhatsApp",
  });
  await upsertSetting("i18n", { defaultLocale: "EN", fallbackNotice: true });
  await upsertSetting("memberAccess", {
    memberLoginEnabled: true,
    registerEnabled: true,
    emailCodeEnabled: true,
    forceLogin: false,
    guestViewShips: true,
    guestViewProducts: true,
    guestInquiry: true,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
