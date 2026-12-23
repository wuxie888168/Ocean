-- Drop obsolete brochure content before shrinking ContentType enum
DELETE ct FROM ContentTranslation ct INNER JOIN Content c ON c.id = ct.contentId WHERE c.type IN ('SHIP','SERVICE','PRODUCT','CASE');
DELETE FROM Content WHERE type IN ('SHIP','SERVICE','PRODUCT','CASE');

-- AlterTable
ALTER TABLE `Content` MODIFY `type` ENUM('NEWS', 'PAGE', 'CONFERENCE') NOT NULL,
    MODIFY `priceLabel` VARCHAR(191) NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE `Inquiry` ADD COLUMN `targetType` ENUM('LISTING', 'PURCHASE', 'AUCTION', 'SERVICE', 'GENERAL') NOT NULL DEFAULT 'GENERAL';

-- AlterTable
ALTER TABLE `Member` ADD COLUMN `company` VARCHAR(191) NOT NULL DEFAULT '',
    ADD COLUMN `country` VARCHAR(191) NOT NULL DEFAULT '',
    ADD COLUMN `kind` ENUM('INDIVIDUAL', 'COMPANY') NOT NULL DEFAULT 'INDIVIDUAL',
    ADD COLUMN `kycDocUrl` VARCHAR(191) NOT NULL DEFAULT '',
    ADD COLUMN `kycNote` VARCHAR(191) NOT NULL DEFAULT '',
    ADD COLUMN `kycStatus` ENUM('NONE', 'PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'NONE',
    ADD COLUMN `level` ENUM('BASIC', 'INTERMEDIATE', 'VIP') NOT NULL DEFAULT 'BASIC',
    ADD COLUMN `phone` VARCHAR(191) NOT NULL DEFAULT '',
    ADD COLUMN `posterRole` ENUM('PLATFORM', 'SHIPOWNER', 'AGENCY', 'BROKER', 'TRADING', 'OTHER') NOT NULL DEFAULT 'SHIPOWNER';

-- CreateTable
CREATE TABLE `ShipType` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `parentId` VARCHAR(191) NULL,
    `nameEn` VARCHAR(191) NOT NULL,
    `nameZh` VARCHAR(191) NOT NULL,
    `nameTl` VARCHAR(191) NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `ShipType_code_key`(`code`),
    UNIQUE INDEX `ShipType_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VesselListing` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `kind` ENUM('SECOND_HAND', 'NEWBUILDING', 'PROPOSED') NOT NULL DEFAULT 'SECOND_HAND',
    `status` ENUM('DRAFT', 'PENDING', 'PUBLISHED', 'REJECTED', 'SOLD', 'DISABLED') NOT NULL DEFAULT 'DRAFT',
    `title` VARCHAR(191) NOT NULL,
    `shipTypeId` VARCHAR(191) NOT NULL,
    `classSociety` VARCHAR(191) NOT NULL DEFAULT '',
    `flag` VARCHAR(191) NOT NULL DEFAULT '',
    `buildPlace` VARCHAR(191) NOT NULL DEFAULT '',
    `buildYear` INTEGER NULL,
    `buildMonth` INTEGER NULL,
    `loa` DOUBLE NULL,
    `beam` DOUBLE NULL,
    `depth` DOUBLE NULL,
    `draft` DOUBLE NULL,
    `dwt` DOUBLE NULL,
    `gt` DOUBLE NULL,
    `nt` DOUBLE NULL,
    `teu` INTEGER NULL,
    `capacityNote` VARCHAR(191) NOT NULL DEFAULT '',
    `navigationArea` VARCHAR(191) NOT NULL DEFAULT '',
    `vesselName` VARCHAR(191) NOT NULL DEFAULT '',
    `imo` VARCHAR(191) NOT NULL DEFAULT '',
    `priceAmount` DOUBLE NULL,
    `priceCurrency` VARCHAR(191) NOT NULL DEFAULT 'USD',
    `posterRole` ENUM('PLATFORM', 'SHIPOWNER', 'AGENCY', 'BROKER', 'TRADING', 'OTHER') NOT NULL DEFAULT 'PLATFORM',
    `operatingStatus` VARCHAR(191) NOT NULL DEFAULT '',
    `maintenance` VARCHAR(191) NOT NULL DEFAULT '',
    `surveyNote` VARCHAR(191) NOT NULL DEFAULT '',
    `remarks` TEXT NOT NULL,
    `coverUrl` VARCHAR(191) NULL,
    `photos` JSON NOT NULL,
    `hasClassCert` BOOLEAN NOT NULL DEFAULT false,
    `hasGa` BOOLEAN NOT NULL DEFAULT false,
    `hasOwnership` BOOLEAN NOT NULL DEFAULT false,
    `hasNationality` BOOLEAN NOT NULL DEFAULT false,
    `hasEquipmentList` BOOLEAN NOT NULL DEFAULT false,
    `extraSpecs` JSON NOT NULL,
    `contactName` VARCHAR(191) NOT NULL DEFAULT '',
    `contactPhone` VARCHAR(191) NOT NULL DEFAULT '',
    `contactEmail` VARCHAR(191) NOT NULL DEFAULT '',
    `memberId` VARCHAR(191) NULL,
    `viewCount` INTEGER NOT NULL DEFAULT 0,
    `rejectReason` VARCHAR(191) NOT NULL DEFAULT '',
    `publishedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `VesselListing_code_key`(`code`),
    UNIQUE INDEX `VesselListing_slug_key`(`slug`),
    INDEX `VesselListing_status_kind_idx`(`status`, `kind`),
    INDEX `VesselListing_shipTypeId_idx`(`shipTypeId`),
    INDEX `VesselListing_dwt_idx`(`dwt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PurchaseRequest` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `status` ENUM('DRAFT', 'PENDING', 'PUBLISHED', 'REJECTED', 'CLOSED', 'DISABLED') NOT NULL DEFAULT 'DRAFT',
    `title` VARCHAR(191) NOT NULL,
    `shipTypeId` VARCHAR(191) NOT NULL,
    `classSociety` VARCHAR(191) NOT NULL DEFAULT '',
    `flag` VARCHAR(191) NOT NULL DEFAULT '',
    `buildPlace` VARCHAR(191) NOT NULL DEFAULT '',
    `yearFrom` INTEGER NULL,
    `yearTo` INTEGER NULL,
    `dwtMin` DOUBLE NULL,
    `dwtMax` DOUBLE NULL,
    `navigationArea` VARCHAR(191) NOT NULL DEFAULT '',
    `budgetAmount` DOUBLE NULL,
    `budgetCurrency` VARCHAR(191) NOT NULL DEFAULT 'USD',
    `posterRole` ENUM('PLATFORM', 'SHIPOWNER', 'AGENCY', 'BROKER', 'TRADING', 'OTHER') NOT NULL DEFAULT 'SHIPOWNER',
    `remarks` TEXT NOT NULL,
    `contactName` VARCHAR(191) NOT NULL DEFAULT '',
    `contactPhone` VARCHAR(191) NOT NULL DEFAULT '',
    `contactEmail` VARCHAR(191) NOT NULL DEFAULT '',
    `memberId` VARCHAR(191) NULL,
    `viewCount` INTEGER NOT NULL DEFAULT 0,
    `rejectReason` VARCHAR(191) NOT NULL DEFAULT '',
    `publishedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `PurchaseRequest_code_key`(`code`),
    UNIQUE INDEX `PurchaseRequest_slug_key`(`slug`),
    INDEX `PurchaseRequest_status_idx`(`status`),
    INDEX `PurchaseRequest_shipTypeId_idx`(`shipTypeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DealRecord` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `shipName` VARCHAR(191) NOT NULL,
    `shipType` VARCHAR(191) NOT NULL,
    `ownerCountry` VARCHAR(191) NOT NULL DEFAULT '',
    `particulars` TEXT NOT NULL,
    `buyerCountry` VARCHAR(191) NOT NULL DEFAULT '',
    `sellerCountry` VARCHAR(191) NOT NULL DEFAULT '',
    `priceAmount` DOUBLE NULL,
    `priceCurrency` VARCHAR(191) NOT NULL DEFAULT 'USD',
    `dwt` DOUBLE NULL,
    `dealDate` DATETIME(3) NOT NULL,
    `scope` ENUM('DOMESTIC', 'INTERNATIONAL') NOT NULL DEFAULT 'INTERNATIONAL',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `DealRecord_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DealReport` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `titleZh` VARCHAR(191) NOT NULL DEFAULT '',
    `titleTl` VARCHAR(191) NOT NULL DEFAULT '',
    `kind` ENUM('MONTHLY', 'QUARTERLY', 'SEMIANNUAL', 'ANNUAL') NOT NULL DEFAULT 'MONTHLY',
    `period` VARCHAR(191) NOT NULL,
    `fileUrl` VARCHAR(191) NOT NULL DEFAULT '',
    `publishedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AuctionLot` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `status` ENUM('DRAFT', 'PENDING', 'OPEN', 'CLOSED', 'WON', 'FAILED') NOT NULL DEFAULT 'DRAFT',
    `title` VARCHAR(191) NOT NULL,
    `shipTypeId` VARCHAR(191) NOT NULL,
    `classSociety` VARCHAR(191) NOT NULL DEFAULT '',
    `flag` VARCHAR(191) NOT NULL DEFAULT '',
    `buildPlace` VARCHAR(191) NOT NULL DEFAULT '',
    `buildYear` INTEGER NULL,
    `buildMonth` INTEGER NULL,
    `loa` DOUBLE NULL,
    `beam` DOUBLE NULL,
    `depth` DOUBLE NULL,
    `dwt` DOUBLE NULL,
    `navigationArea` VARCHAR(191) NOT NULL DEFAULT '',
    `startPrice` DOUBLE NOT NULL,
    `currentPrice` DOUBLE NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'CNY',
    `depositAmount` DOUBLE NOT NULL DEFAULT 0,
    `posterRole` ENUM('PLATFORM', 'SHIPOWNER', 'AGENCY', 'BROKER', 'TRADING', 'OTHER') NOT NULL DEFAULT 'PLATFORM',
    `remarks` TEXT NOT NULL,
    `coverUrl` VARCHAR(191) NULL,
    `startAt` DATETIME(3) NOT NULL,
    `endAt` DATETIME(3) NOT NULL,
    `winnerMemberId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AuctionLot_code_key`(`code`),
    UNIQUE INDEX `AuctionLot_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AuctionApplication` (
    `id` VARCHAR(191) NOT NULL,
    `lotId` VARCHAR(191) NOT NULL,
    `memberId` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING', 'DEPOSIT_CONFIRMED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `note` VARCHAR(191) NOT NULL DEFAULT '',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AuctionApplication_lotId_memberId_key`(`lotId`, `memberId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AuctionBid` (
    `id` VARCHAR(191) NOT NULL,
    `lotId` VARCHAR(191) NOT NULL,
    `memberId` VARCHAR(191) NOT NULL,
    `amount` DOUBLE NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AuctionBid_lotId_createdAt_idx`(`lotId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ServiceCategory` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `nameEn` VARCHAR(191) NOT NULL,
    `nameZh` VARCHAR(191) NOT NULL,
    `nameTl` VARCHAR(191) NOT NULL,
    `summaryEn` TEXT NOT NULL,
    `summaryZh` TEXT NOT NULL,
    `summaryTl` TEXT NOT NULL,
    `processEn` TEXT NOT NULL,
    `processZh` TEXT NOT NULL,
    `processTl` TEXT NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `ServiceCategory_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ServiceProvider` (
    `id` VARCHAR(191) NOT NULL,
    `categoryId` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `intro` TEXT NOT NULL,
    `contactName` VARCHAR(191) NOT NULL DEFAULT '',
    `phone` VARCHAR(191) NOT NULL DEFAULT '',
    `email` VARCHAR(191) NOT NULL DEFAULT '',
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED', 'DISABLED') NOT NULL DEFAULT 'PENDING',
    `memberId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ServiceApplication` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `categoryId` VARCHAR(191) NOT NULL,
    `providerId` VARCHAR(191) NULL,
    `memberId` VARCHAR(191) NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL DEFAULT '',
    `company` VARCHAR(191) NOT NULL DEFAULT '',
    `shipInfo` TEXT NOT NULL,
    `message` TEXT NOT NULL,
    `status` ENUM('NEW', 'PROCESSING', 'COMPLETED', 'CLOSED') NOT NULL DEFAULT 'NEW',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ServiceApplication_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ConferenceRegistration` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `company` VARCHAR(191) NOT NULL DEFAULT '',
    `phone` VARCHAR(191) NOT NULL DEFAULT '',
    `memberId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Favorite` (
    `id` VARCHAR(191) NOT NULL,
    `memberId` VARCHAR(191) NOT NULL,
    `targetType` VARCHAR(191) NOT NULL,
    `targetId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Favorite_memberId_targetType_targetId_key`(`memberId`, `targetType`, `targetId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ShipType` ADD CONSTRAINT `ShipType_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `ShipType`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VesselListing` ADD CONSTRAINT `VesselListing_shipTypeId_fkey` FOREIGN KEY (`shipTypeId`) REFERENCES `ShipType`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VesselListing` ADD CONSTRAINT `VesselListing_memberId_fkey` FOREIGN KEY (`memberId`) REFERENCES `Member`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequest` ADD CONSTRAINT `PurchaseRequest_shipTypeId_fkey` FOREIGN KEY (`shipTypeId`) REFERENCES `ShipType`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequest` ADD CONSTRAINT `PurchaseRequest_memberId_fkey` FOREIGN KEY (`memberId`) REFERENCES `Member`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuctionLot` ADD CONSTRAINT `AuctionLot_shipTypeId_fkey` FOREIGN KEY (`shipTypeId`) REFERENCES `ShipType`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuctionApplication` ADD CONSTRAINT `AuctionApplication_lotId_fkey` FOREIGN KEY (`lotId`) REFERENCES `AuctionLot`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuctionApplication` ADD CONSTRAINT `AuctionApplication_memberId_fkey` FOREIGN KEY (`memberId`) REFERENCES `Member`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuctionBid` ADD CONSTRAINT `AuctionBid_lotId_fkey` FOREIGN KEY (`lotId`) REFERENCES `AuctionLot`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuctionBid` ADD CONSTRAINT `AuctionBid_memberId_fkey` FOREIGN KEY (`memberId`) REFERENCES `Member`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ServiceProvider` ADD CONSTRAINT `ServiceProvider_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `ServiceCategory`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ServiceApplication` ADD CONSTRAINT `ServiceApplication_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `ServiceCategory`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ServiceApplication` ADD CONSTRAINT `ServiceApplication_providerId_fkey` FOREIGN KEY (`providerId`) REFERENCES `ServiceProvider`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ServiceApplication` ADD CONSTRAINT `ServiceApplication_memberId_fkey` FOREIGN KEY (`memberId`) REFERENCES `Member`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ConferenceRegistration` ADD CONSTRAINT `ConferenceRegistration_memberId_fkey` FOREIGN KEY (`memberId`) REFERENCES `Member`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Favorite` ADD CONSTRAINT `Favorite_memberId_fkey` FOREIGN KEY (`memberId`) REFERENCES `Member`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

