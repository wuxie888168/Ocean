import {
  PrismaClient,
  type ListingKind,
  type PosterRole,
  type MemberLevel,
  type KycStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { SHIP_TYPE_SEED } from "../src/lib/ship-types";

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
    create: { email: "admin@oceanmarine.example", name: "Administrator", passwordHash: adminPass, role: "ADMINISTRATOR" },
  });
  await prisma.user.upsert({
    where: { email: "editor@oceanmarine.example" },
    update: { passwordHash: editorPass, role: "EDITOR", name: "Editor" },
    create: { email: "editor@oceanmarine.example", name: "Editor", passwordHash: editorPass, role: "EDITOR" },
  });
  await prisma.user.upsert({
    where: { email: "service@oceanmarine.example" },
    update: { passwordHash: servicePass, role: "CUSTOMER_SERVICE", name: "Customer Service" },
    create: { email: "service@oceanmarine.example", name: "Customer Service", passwordHash: servicePass, role: "CUSTOMER_SERVICE" },
  });

  const members: Array<{
    code: string;
    name: string;
    email: string;
    status: "ACTIVE" | "DISABLED";
    level: MemberLevel;
    kycStatus: KycStatus;
    posterRole: PosterRole;
    company: string;
  }> = [
    { code: "MB-0001", name: "Michael Santos", email: "michael@example.com", status: "ACTIVE", level: "BASIC", kycStatus: "NONE", posterRole: "SHIPOWNER", company: "Santos Shipping" },
    { code: "MB-0002", name: "John Williams", email: "john@example.com", status: "ACTIVE", level: "INTERMEDIATE", kycStatus: "APPROVED", posterRole: "BROKER", company: "Williams Brokerage" },
    { code: "MB-0003", name: "David Chen", email: "david@example.com", status: "DISABLED", level: "BASIC", kycStatus: "NONE", posterRole: "TRADING", company: "Chen Trading" },
    { code: "MB-0004", name: "Maria Cruz", email: "maria@example.com", status: "ACTIVE", level: "VIP", kycStatus: "APPROVED", posterRole: "AGENCY", company: "Cruz Marine" },
    { code: "MB-0005", name: "James Miller", email: "james@example.com", status: "ACTIVE", level: "BASIC", kycStatus: "PENDING", posterRole: "SHIPOWNER", company: "" },
  ];

  for (const item of members) {
    await prisma.member.upsert({
      where: { email: item.email },
      update: { ...item, passwordHash: memberPass, phone: "+63 917 000 1111", country: "Philippines" },
      create: { ...item, passwordHash: memberPass, phone: "+63 917 000 1111", country: "Philippines" },
    });
  }

  const typeIds: Record<string, string> = {};
  for (const [index, group] of SHIP_TYPE_SEED.entries()) {
    const parent = await prisma.shipType.upsert({
      where: { code: group.code },
      update: { slug: group.slug, nameEn: group.nameEn, nameZh: group.nameZh, nameTl: group.nameTl, sortOrder: index },
      create: { code: group.code, slug: group.slug, nameEn: group.nameEn, nameZh: group.nameZh, nameTl: group.nameTl, sortOrder: index },
    });
    typeIds[group.code] = parent.id;
    for (const [childIndex, child] of group.children.entries()) {
      const saved = await prisma.shipType.upsert({
        where: { code: child.code },
        update: {
          slug: child.slug,
          parentId: parent.id,
          nameEn: child.nameEn,
          nameZh: child.nameZh,
          nameTl: child.nameTl,
          sortOrder: childIndex,
        },
        create: {
          code: child.code,
          slug: child.slug,
          parentId: parent.id,
          nameEn: child.nameEn,
          nameZh: child.nameZh,
          nameTl: child.nameTl,
          sortOrder: childIndex,
        },
      });
      typeIds[child.code] = saved.id;
    }
  }

  const listings: Array<{
    code: string;
    kind: ListingKind;
    status: "PUBLISHED" | "PENDING" | "SOLD" | "DRAFT";
    title: string;
    type: string;
    classSociety: string;
    flag: string;
    buildPlace: string;
    buildYear: number;
    buildMonth: number;
    loa: number;
    beam: number;
    depth: number;
    dwt?: number;
    teu?: number;
    capacityNote?: string;
    price: number;
    currency: string;
    posterRole: PosterRole;
    vesselName: string;
  }> = [
    { code: "SS10001", kind: "SECOND_HAND", status: "PUBLISHED", title: "26800 T Bulk Carrier For Sale", type: "BULK", classSociety: "CCS", flag: "China", buildPlace: "China", buildYear: 2012, buildMonth: 6, loa: 169.4, beam: 25, depth: 14.3, dwt: 26800, price: 9800000, currency: "USD", posterRole: "PLATFORM", vesselName: "MV Coral Wind" },
    { code: "SS10002", kind: "SECOND_HAND", status: "PUBLISHED", title: "53800 T Bulk Carrier For Sale", type: "BULK", classSociety: "NK", flag: "Marshall Islands", buildPlace: "Japan", buildYear: 2010, buildMonth: 4, loa: 190, beam: 32.26, depth: 17.5, dwt: 53800, price: 14500000, currency: "USD", posterRole: "SHIPOWNER", vesselName: "MV Island Grain" },
    { code: "SS10003", kind: "SECOND_HAND", status: "PUBLISHED", title: "6650 T Product Oil Tanker For Sale", type: "PRODUCT", classSociety: "CCS", flag: "China", buildPlace: "China", buildYear: 2008, buildMonth: 11, loa: 112.4, beam: 15, depth: 7.7, dwt: 6650, price: 4200000, currency: "USD", posterRole: "PLATFORM", vesselName: "MT Blue Harbor" },
    { code: "SS10004", kind: "SECOND_HAND", status: "PUBLISHED", title: "1132 TEU Container Ship For Sale", type: "CONT", classSociety: "CCS", flag: "Hong Kong", buildPlace: "China", buildYear: 2011, buildMonth: 3, loa: 147.8, beam: 23.2, depth: 11.5, teu: 1132, dwt: 16800, price: 7600000, currency: "USD", posterRole: "AGENCY", vesselName: "MV Box Line 8" },
    { code: "SS10005", kind: "SECOND_HAND", status: "PUBLISHED", title: "5120 T Deck Barge For Sale", type: "DECKBARGE", classSociety: "CCS", flag: "China", buildPlace: "China", buildYear: 2018, buildMonth: 9, loa: 91.5, beam: 24.4, depth: 5.5, dwt: 5120, price: 1800000, currency: "USD", posterRole: "SHIPOWNER", vesselName: "BD Deck 21" },
    { code: "SS10006", kind: "SECOND_HAND", status: "PUBLISHED", title: "2000 PS Harbor Tug For Sale", type: "HTUG", classSociety: "CCS", flag: "Philippines", buildPlace: "China", buildYear: 2016, buildMonth: 2, loa: 32.8, beam: 10.6, depth: 4.6, capacityNote: "2000 PS", price: 2100000, currency: "USD", posterRole: "PLATFORM", vesselName: "TB Harbor 6" },
    { code: "SS10007", kind: "SECOND_HAND", status: "SOLD", title: "7500 T Bulk Carrier For Sale", type: "BULK", classSociety: "ZC", flag: "China", buildPlace: "China", buildYear: 2007, buildMonth: 5, loa: 118, beam: 18.2, depth: 9.1, dwt: 7500, price: 1950000, currency: "USD", posterRole: "BROKER", vesselName: "MV South Grain" },
    { code: "SS10008", kind: "SECOND_HAND", status: "PENDING", title: "9800 T General Cargo Ship For Sale", type: "GC", classSociety: "BV", flag: "Panama", buildPlace: "China", buildYear: 2009, buildMonth: 8, loa: 128, beam: 20.4, depth: 10.2, dwt: 9800, price: 3600000, currency: "USD", posterRole: "SHIPOWNER", vesselName: "MV Pending Star" },
    { code: "SN10001", kind: "NEWBUILDING", status: "PUBLISHED", title: "27600 T Container Ship Newbuilding", type: "CONT", classSociety: "ZC", flag: "China", buildPlace: "China", buildYear: 2027, buildMonth: 6, loa: 156.3, beam: 27.3, depth: 13.8, dwt: 27600, teu: 1510, price: 28000000, currency: "USD", posterRole: "PLATFORM", vesselName: "NB Box 1510" },
    { code: "SN10002", kind: "NEWBUILDING", status: "PUBLISHED", title: "4500 T Chemical Tanker Newbuilding", type: "CHEM", classSociety: "CCS", flag: "China", buildPlace: "China", buildYear: 2027, buildMonth: 3, loa: 99.85, beam: 16, depth: 8.1, dwt: 4500, price: 12500000, currency: "USD", posterRole: "PLATFORM", vesselName: "NB Chem 45" },
    { code: "SN10003", kind: "PROPOSED", status: "PUBLISHED", title: "Proposed 8000 T MPP", type: "MPP", classSociety: "CCS", flag: "Philippines", buildPlace: "China", buildYear: 2028, buildMonth: 1, loa: 119, beam: 20, depth: 10, dwt: 8000, price: 15000000, currency: "USD", posterRole: "SHIPOWNER", vesselName: "Proposed MPP 8" },
    { code: "SS10009", kind: "SECOND_HAND", status: "PUBLISHED", title: "8200 T General Cargo Ship For Sale", type: "GC", classSociety: "CCS", flag: "China", buildPlace: "China", buildYear: 2013, buildMonth: 4, loa: 122.6, beam: 19.8, depth: 9.6, dwt: 8200, price: 4100000, currency: "USD", posterRole: "PLATFORM", vesselName: "MV Harbor Grain" },
    { code: "SS10010", kind: "SECOND_HAND", status: "PUBLISHED", title: "12500 T Crude Oil Tanker For Sale", type: "CRUDE", classSociety: "ABS", flag: "Panama", buildPlace: "South Korea", buildYear: 2009, buildMonth: 10, loa: 144.2, beam: 22.6, depth: 12.1, dwt: 12500, price: 8700000, currency: "USD", posterRole: "SHIPOWNER", vesselName: "MT Pacific Line" },
    { code: "SS10011", kind: "SECOND_HAND", status: "PUBLISHED", title: "6800 T Chemical Tanker For Sale", type: "CHEM", classSociety: "CCS", flag: "Singapore", buildPlace: "China", buildYear: 2014, buildMonth: 7, loa: 118.4, beam: 17.2, depth: 8.8, dwt: 6800, price: 6900000, currency: "USD", posterRole: "AGENCY", vesselName: "MT Chem Star" },
    { code: "SS10012", kind: "SECOND_HAND", status: "PUBLISHED", title: "3200 T Split Hopper Barge For Sale", type: "SPLIT", classSociety: "CCS", flag: "China", buildPlace: "China", buildYear: 2017, buildMonth: 5, loa: 78.5, beam: 16.8, depth: 5.2, dwt: 3200, price: 1650000, currency: "USD", posterRole: "SHIPOWNER", vesselName: "BD Split 12" },
  ];

  function coverFor(type: string, kind: string) {
    if (kind === "NEWBUILDING" || kind === "PROPOSED") return "/media/ship-newbuild.jpg";
    if (["PRODUCT", "CRUDE", "CHEM", "LNG", "LPG", "BUNKER"].includes(type)) return "/media/ship-tanker.jpg";
    if (["CONT", "RORO"].includes(type)) return "/media/ship-container.jpg";
    if (["DECKBARGE", "SPLIT", "NOPROP", "ACCOM"].includes(type)) return "/media/ship-barge.jpg";
    if (["HTUG", "OTUG", "CTUG", "AHTS", "PSV"].includes(type)) return "/media/ship-tug.jpg";
    return "/media/ship-bulk.jpg";
  }

  const owner = await prisma.member.findUnique({ where: { email: "michael@example.com" } });

  for (const item of listings) {
    await prisma.vesselListing.upsert({
      where: { code: item.code },
      update: {
        title: item.title,
        status: item.status,
        coverUrl: coverFor(item.type, item.kind),
        photos: [coverFor(item.type, item.kind)],
      },
      create: {
        code: item.code,
        slug: item.code.toLowerCase(),
        kind: item.kind,
        status: item.status,
        title: item.title,
        shipTypeId: typeIds[item.type],
        classSociety: item.classSociety,
        flag: item.flag,
        buildPlace: item.buildPlace,
        buildYear: item.buildYear,
        buildMonth: item.buildMonth,
        loa: item.loa,
        beam: item.beam,
        depth: item.depth,
        dwt: item.dwt,
        teu: item.teu,
        capacityNote: item.capacityNote || "",
        navigationArea: "A1+A2+A3",
        vesselName: item.vesselName,
        imo: `9${item.code.slice(-6)}`,
        priceAmount: item.price,
        priceCurrency: item.currency,
        posterRole: item.posterRole,
        operatingStatus: "In service",
        maintenance: "Average",
        surveyNote: "Docking survey within 12 months",
        remarks: "Demo listing for Ocean Marine platform.",
        coverUrl: coverFor(item.type, item.kind),
        photos: [coverFor(item.type, item.kind)],
        extraSpecs: { mePower: "3200kw", speed: "12kn" },
        contactName: "Ocean Marine Desk",
        contactPhone: "+63 2 8000 1234",
        contactEmail: "sales@oceanmarine.example",
        memberId: item.status === "PENDING" ? owner?.id : undefined,
        publishedAt: item.status === "PUBLISHED" || item.status === "SOLD" ? new Date() : null,
        hasClassCert: true,
        hasGa: true,
      },
    });
  }

  const purchases = [
    { code: "SP10001", title: "75000 T Bulk Carrier For Purchase", type: "BULK", yearFrom: 2000, yearTo: 2010, dwtMin: 70000, dwtMax: 80000, place: "China", role: "BROKER" as PosterRole },
    { code: "SP10002", title: "450 TEU Container Ship For Purchase", type: "CONT", yearFrom: 1999, yearTo: 2008, dwtMin: 6000, dwtMax: 9000, place: "China", role: "SHIPOWNER" as PosterRole },
    { code: "SP10003", title: "5000 T Product Oil Tanker For Purchase", type: "PRODUCT", yearFrom: 2005, yearTo: 2018, dwtMin: 4000, dwtMax: 7000, place: "Unlimited", role: "TRADING" as PosterRole },
    { code: "SP10004", title: "1500 Car RORO For Purchase", type: "RORO", yearFrom: 1990, yearTo: 2005, place: "Others", role: "AGENCY" as PosterRole },
  ];

  for (const item of purchases) {
    await prisma.purchaseRequest.upsert({
      where: { code: item.code },
      update: { title: item.title, status: "PUBLISHED" },
      create: {
        code: item.code,
        slug: item.code.toLowerCase(),
        status: "PUBLISHED",
        title: item.title,
        shipTypeId: typeIds[item.type],
        classSociety: "CCS,ABS",
        buildPlace: item.place,
        yearFrom: item.yearFrom,
        yearTo: item.yearTo,
        dwtMin: item.dwtMin,
        dwtMax: item.dwtMax,
        navigationArea: "A1+A2+A3",
        posterRole: item.role,
        remarks: "Demo purchase request.",
        contactName: "Purchase Desk",
        contactPhone: "+63 2 8000 1234",
        contactEmail: "buy@oceanmarine.example",
        publishedAt: new Date(),
      },
    });
  }

  const deals = [
    { code: "DL10001", shipName: "MV Coral Wind", shipType: "Bulk Carrier", buyer: "Chinese buyer", seller: "Chinese seller", price: 9100000, dwt: 26800, scope: "DOMESTIC" as const, date: "2026-07-12" },
    { code: "DL10002", shipName: "MT Blue Harbor", shipType: "Product Oil Tanker", buyer: "Singapore buyer", seller: "Chinese seller", price: 3980000, dwt: 6650, scope: "INTERNATIONAL" as const, date: "2026-03-18" },
    { code: "DL10003", shipName: "MV Box Line 8", shipType: "Container Ship", buyer: "Philippine buyer", seller: "Hong Kong seller", price: 7200000, dwt: 16800, scope: "INTERNATIONAL" as const, date: "2025-12-09" },
    { code: "DL10004", shipName: "TB Harbor 6", shipType: "Harbor Tug", buyer: "Philippine buyer", seller: "Chinese seller", price: 1980000, dwt: 0, scope: "INTERNATIONAL" as const, date: "2026-06-02" },
    { code: "DL10005", shipName: "MV Harbor Grain", shipType: "General Cargo Ship", buyer: "Chinese buyer", seller: "Chinese seller", price: 3850000, dwt: 8200, scope: "DOMESTIC" as const, date: "2026-05-21" },
    { code: "DL10006", shipName: "MT Pacific Line", shipType: "Crude Oil Tanker", buyer: "Singapore buyer", seller: "Korean seller", price: 8200000, dwt: 12500, scope: "INTERNATIONAL" as const, date: "2026-04-16" },
  ];
  for (const item of deals) {
    await prisma.dealRecord.upsert({
      where: { code: item.code },
      update: { shipName: item.shipName },
      create: {
        code: item.code,
        shipName: item.shipName,
        shipType: item.shipType,
        ownerCountry: item.seller.replace(" seller", ""),
        particulars: `${item.dwt || "-"} DWT · ${item.shipType}`,
        buyerCountry: item.buyer,
        sellerCountry: item.seller,
        priceAmount: item.price,
        priceCurrency: "USD",
        dwt: item.dwt,
        dealDate: new Date(item.date),
        scope: item.scope,
      },
    });
  }

  await prisma.dealReport.upsert({
    where: { id: "report-2026-h1" },
    update: {},
    create: { id: "report-2026-h1", title: "2026 Semi-annual Ship Transaction Report", titleZh: "2026 上半年船舶成交报告", titleTl: "2026 Semi-annual Report", kind: "SEMIANNUAL", period: "2026-H1" },
  });
  await prisma.dealReport.upsert({
    where: { id: "report-2026-06" },
    update: {},
    create: { id: "report-2026-06", title: "Transaction Record Jun. 2026", titleZh: "2026 年 6 月成交记录", titleTl: "Hunyo 2026", kind: "MONTHLY", period: "2026-06" },
  });

  const now = new Date();
  await prisma.auctionLot.upsert({
    where: { code: "AC10001" },
    update: {},
    create: {
      code: "AC10001",
      slug: "ac10001",
      status: "OPEN",
      title: "Auction: 13800 T Bulk Carrier",
      shipTypeId: typeIds.BULK,
      classSociety: "CCS",
      flag: "China",
      buildPlace: "China",
      buildYear: 2009,
      buildMonth: 11,
      loa: 139.8,
      beam: 20,
      depth: 10.6,
      dwt: 13800,
      navigationArea: "A1+A2",
      startPrice: 13800000,
      currentPrice: 13800000,
      currency: "CNY",
      depositAmount: 500000,
      remarks: "Demo open auction.",
      startAt: new Date(now.getTime() - 86400000),
      endAt: new Date(now.getTime() + 7 * 86400000),
    },
  });
  await prisma.auctionLot.upsert({
    where: { code: "AC10002" },
    update: {},
    create: {
      code: "AC10002",
      slug: "ac10002",
      status: "WON",
      title: "Auction: 7800 T TSHD",
      shipTypeId: typeIds.TSHD,
      classSociety: "CCS",
      flag: "China",
      buildPlace: "China",
      buildYear: 1999,
      buildMonth: 10,
      loa: 73.8,
      beam: 14,
      depth: 5.1,
      dwt: 7800,
      startPrice: 7800000,
      currentPrice: 8200000,
      currency: "CNY",
      depositAmount: 300000,
      remarks: "Demo closed auction.",
      startAt: new Date("2026-05-01"),
      endAt: new Date("2026-05-20"),
    },
  });

  const services = [
    { slug: "financing", nameEn: "Financing", nameZh: "融资", nameTl: "Financing", summary: "Ship financing support for buyers and owners.", summaryZh: "为买家和船东提供船舶融资支持。" },
    { slug: "valuation", nameEn: "Valuation", nameZh: "估价", nameTl: "Valuation", summary: "Independent valuation based on recent market fixtures.", summaryZh: "根据近期市场成交提供独立估价。" },
    { slug: "inspection", nameEn: "Inspection", nameZh: "勘验", nameTl: "Inspection", summary: "On-site technical inspection and condition reports.", summaryZh: "现场技术勘验并出具船况报告。" },
    { slug: "delivery", nameEn: "Ship Receiving & Delivery", nameZh: "接送船", nameTl: "Delivery", summary: "Handover, crew coordination and delivery attendance.", summaryZh: "交接船、船员协调与交船现场服务。" },
    { slug: "agency", nameEn: "Import & Export Agency", nameZh: "进出口代理", nameTl: "Agency", summary: "Import and export documentation and agency services.", summaryZh: "进出口单证与代理服务。" },
  ];
  for (const [index, item] of services.entries()) {
    const category = await prisma.serviceCategory.upsert({
      where: { slug: item.slug },
      update: { nameEn: item.nameEn, nameZh: item.nameZh, summaryEn: item.summary, summaryZh: item.summaryZh },
      create: {
        slug: item.slug,
        nameEn: item.nameEn,
        nameZh: item.nameZh,
        nameTl: item.nameTl,
        summaryEn: item.summary,
        summaryZh: item.summaryZh,
        summaryTl: item.summary,
        processEn: "1. Apply\n2. Confirm ship and place\n3. Sign agreement\n4. Execute service\n5. Deliver report",
        processZh: "1. 提交申请\n2. 确认船舶与地点\n3. 签署协议\n4. 执行服务\n5. 交付报告",
        processTl: "1. Apply\n2. Confirm\n3. Sign\n4. Execute\n5. Deliver",
        sortOrder: index,
      },
    });
    await prisma.serviceProvider.upsert({
      where: { id: `provider-${item.slug}` },
      update: { status: "APPROVED" },
      create: {
        id: `provider-${item.slug}`,
        categoryId: category.id,
        name: `Ocean Marine ${item.nameEn}`,
        intro: item.summaryZh,
        contactName: "Service Desk",
        phone: "+63 2 8000 1234",
        email: "service@oceanmarine.example",
        status: "APPROVED",
      },
    });
  }

  const pages = [
    { code: "NEWS-001", slug: "news-001", type: "NEWS" as const, name: "Owners return to modern bulk carrier purchases", subtitle: "Market · 2026-12-18", description: "Demo news on second-hand bulk carrier demand in Asia.", zh: { name: "船东重新采购现代化散货船", subtitle: "市场 · 2026-12-18", description: "亚洲二手散货船需求回升。" } },
    { code: "NEWS-002", slug: "news-002", type: "NEWS" as const, name: "Shipyards report fuller newbuilding slots", subtitle: "Newbuilding · 2026-12-10", description: "Demo news on yard capacity and delivery windows.", zh: { name: "船厂新造船位趋于饱和", subtitle: "新造 · 2026-12-10", description: "船厂产能与交船窗口趋紧。" } },
    { code: "NEWS-003", slug: "news-003", type: "NEWS" as const, name: "Product tanker fixtures stay active in Asia", subtitle: "Market · 2026-12-16", description: "Charterers continue to take modern MR and LR tonnage.", zh: { name: "亚洲成品油轮成交保持活跃", subtitle: "市场 · 2026-12-16", description: "租家继续吸纳现代化 MR 与 LR 型运力。" } },
    { code: "NEWS-004", slug: "news-004", type: "NEWS" as const, name: "Regional yards win feeder container orders", subtitle: "Newbuilding · 2026-12-12", description: "Feeder container orders support yard employment into 2027.", zh: { name: "区域船厂再获支线集装箱船订单", subtitle: "新造 · 2026-12-12", description: "支线箱船订单支撑船厂至 2027 年的生产安排。" } },
    { code: "NEWS-005", slug: "news-005", type: "NEWS" as const, name: "Inspection demand rises ahead of year-end sales", subtitle: "Market · 2026-12-08", description: "Buyers request more condition surveys before closing second-hand deals.", zh: { name: "年末成交前勘验需求上升", subtitle: "市场 · 2026-12-08", description: "买家在二手船成交前更多要求船况勘验。" } },
    { code: "PAGE-ABOUT", slug: "about", type: "PAGE" as const, name: "About Ocean Marine", subtitle: "Platform introduction", description: "Ocean Marine connects shipowners, brokers and buyers for sale, purchase, newbuilding and related services.", zh: { name: "关于 Ocean Marine", subtitle: "平台介绍", description: "Ocean Marine 连接船东、经纪人和买家，提供船舶出售、求购、新造及相关服务。" } },
    { code: "PAGE-HELP", slug: "help", type: "PAGE" as const, name: "Help Center", subtitle: "How to buy or sell", description: "Register, publish a listing, wait for review, then contact the other party through the platform.", zh: { name: "帮助中心", subtitle: "如何买卖船舶", description: "注册后发布信息，等待审核，再通过平台联系对方。" } },
    { code: "PAGE-PRIVACY", slug: "privacy", type: "PAGE" as const, name: "Privacy Policy", subtitle: "Privacy", description: "We use account and listing data only to operate the ship trading platform.", zh: { name: "隐私政策", subtitle: "隐私", description: "我们仅将账户和船舶信息用于运营船舶交易平台。" } },
    { code: "PAGE-TERMS", slug: "terms", type: "PAGE" as const, name: "User Agreement", subtitle: "Terms", description: "Members must submit accurate vessel information and follow platform review rules.", zh: { name: "用户协议", subtitle: "条款", description: "会员须提交真实船舶信息，并遵守平台审核规则。" } },
    { code: "PAGE-DISCLAIMER", slug: "disclaimer", type: "PAGE" as const, name: "Disclaimer", subtitle: "Disclaimer", description: "Listing information is provided by members and reviewed by the platform. Buyers should inspect vessels independently.", zh: { name: "免责声明", subtitle: "免责声明", description: "船舶信息由会员提供并经平台审核，买方应自行勘验。" } },
    { code: "CONF-001", slug: "conference-2026", type: "CONFERENCE" as const, name: "Ocean Marine Ship Enterprises Conference", subtitle: "Manila · 2026", description: "An industry meeting for owners, yards and brokers covering S&P, newbuilding and marine services.", zh: { name: "Ocean Marine 船商会", subtitle: "马尼拉 · 2026", description: "面向船东、船厂和经纪人的船舶买卖、新造与海事服务会议。" } },
  ];
  for (const item of pages) {
    const saved = await prisma.content.upsert({
      where: { code: item.code },
      update: {
        name: item.name,
        subtitle: item.subtitle,
        description: item.description,
        status: "PUBLISHED",
        type: item.type,
        slug: item.slug,
      },
      create: {
        code: item.code,
        slug: item.slug,
        type: item.type,
        status: "PUBLISHED",
        name: item.name,
        subtitle: item.subtitle,
        description: item.description,
        spec: "",
      },
    });
    await prisma.contentTranslation.deleteMany({ where: { contentId: saved.id } });
    if (item.zh) {
      await prisma.contentTranslation.create({
        data: {
          contentId: saved.id,
          locale: "zh-CN",
          name: item.zh.name,
          subtitle: item.zh.subtitle,
          description: item.zh.description,
          spec: "",
        },
      });
    }
  }

  await prisma.inquiry.upsert({
    where: { code: "INQ-20261220-0001" },
    update: {},
    create: {
      code: "INQ-20261220-0001",
      name: "Michael Santos",
      email: "michael@example.com",
      targetType: "LISTING",
      targetName: "26800 T Bulk Carrier For Sale",
      targetCode: "SS10001",
      message: "Please share inspection arrangement.",
      memberId: owner?.id,
    },
  });

  await upsertSetting("site", {
    siteName: "Ocean Marine",
    brandEn: "Ocean Marine",
    subtitle: "Global Ship S&P Platform",
    email: "sales@oceanmarine.example",
    phone: "+63 2 8000 1234",
    whatsapp: "+63 917 000 0000",
    address: "Manila, Philippines",
    seoTitle: "Ocean Marine | Ship Sale, Purchase and Newbuilding",
    about: "Ocean Marine is a ship sale and purchase platform for second-hand vessels, newbuildings, bidding and related marine services.",
  });
  await upsertSetting("homepage", {
    bannerTitle: "Find the right ship. Close the deal.",
    bannerSubtitle: "Sale · Purchase · Newbuilding · Bidding · Services",
    buttonText: "Search ships",
    buttonLink: "/sale",
    contactBlock: "Manila · Email · WhatsApp",
  });
  await upsertSetting("i18n", { defaultLocale: "EN", fallbackNotice: true });
  await upsertSetting("memberAccess", {
    memberLoginEnabled: true,
    registerEnabled: true,
    emailCodeEnabled: true,
    forceLogin: false,
    guestViewShips: true,
    guestInquiry: true,
  });
  await upsertSetting("ads", { homeBanner: "", homeBannerLink: "", listBanner: "", listBannerLink: "" });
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

