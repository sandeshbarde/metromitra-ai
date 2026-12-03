-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "email" TEXT,
    "passwordHash" TEXT,
    "role" TEXT NOT NULL DEFAULT 'COMMUTER',
    "isGuest" BOOLEAN NOT NULL DEFAULT false,
    "displayName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_preferences" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',
    "routePreference" TEXT NOT NULL DEFAULT 'fastest',
    "theme" TEXT NOT NULL DEFAULT 'light',
    "accessibleOnly" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "metro_lines" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "operator" TEXT NOT NULL,
    "colorHex" TEXT NOT NULL,
    "corridor" TEXT NOT NULL,
    "verificationStatus" TEXT NOT NULL,
    "dataSource" TEXT NOT NULL,
    "lastUpdated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "metro_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stations" (
    "id" TEXT NOT NULL,
    "sequenceNumber" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "marathiName" TEXT NOT NULL,
    "hindiName" TEXT NOT NULL,
    "metroLineId" TEXT NOT NULL,
    "isInterchange" BOOLEAN NOT NULL DEFAULT false,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "schematicX" INTEGER NOT NULL,
    "schematicY" INTEGER NOT NULL,
    "verificationStatus" TEXT NOT NULL,
    "wheelchairAccessible" BOOLEAN NOT NULL DEFAULT true,
    "dataSource" TEXT NOT NULL,
    "lastUpdated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "stations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "station_aliases" (
    "id" TEXT NOT NULL,
    "stationId" TEXT NOT NULL,
    "alias" TEXT NOT NULL,

    CONSTRAINT "station_aliases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "station_connections" (
    "id" TEXT NOT NULL,
    "fromStationId" TEXT NOT NULL,
    "toStationId" TEXT NOT NULL,
    "metroLineId" TEXT NOT NULL,
    "distanceKm" DOUBLE PRECISION NOT NULL,
    "estimatedTravelTimeMinutes" INTEGER,
    "connectionType" TEXT NOT NULL,
    "serviceStatus" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "accessible" BOOLEAN NOT NULL DEFAULT true,
    "dataSource" TEXT NOT NULL,
    "lastUpdated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "station_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "station_status" (
    "id" TEXT NOT NULL,
    "stationId" TEXT NOT NULL,
    "verificationStatus" TEXT NOT NULL,
    "notes" TEXT,
    "dataSource" TEXT NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "station_status_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interchanges" (
    "id" TEXT NOT NULL,
    "stationId" TEXT NOT NULL,
    "targetStationId" TEXT NOT NULL,
    "fromLineId" TEXT NOT NULL,
    "toLineId" TEXT NOT NULL,
    "walkingDistanceMeters" INTEGER NOT NULL,
    "estimatedWalkMinutes" INTEGER NOT NULL,
    "transferDescription" TEXT NOT NULL,
    "wheelchairAccessible" BOOLEAN NOT NULL DEFAULT true,
    "serviceStatus" TEXT NOT NULL,
    "dataSource" TEXT NOT NULL,
    "lastUpdated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "interchanges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journey_searches" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "originStationId" TEXT NOT NULL,
    "destinationStationId" TEXT NOT NULL,
    "preference" TEXT NOT NULL,
    "totalDistanceKm" DOUBLE PRECISION NOT NULL,
    "estimatedMinutes" INTEGER,
    "transfers" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "journey_searches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journey_segments" (
    "id" TEXT NOT NULL,
    "journeySearchId" TEXT NOT NULL,
    "segmentOrder" INTEGER NOT NULL,
    "fromStationId" TEXT NOT NULL,
    "toStationId" TEXT NOT NULL,
    "metroLineId" TEXT NOT NULL,
    "distanceKm" DOUBLE PRECISION NOT NULL,
    "estimatedMinutes" INTEGER,
    "serviceStatus" TEXT NOT NULL,

    CONSTRAINT "journey_segments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "saved_routes" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "originStationId" TEXT NOT NULL,
    "destinationStationId" TEXT NOT NULL,
    "preference" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "saved_routes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crowd_observations" (
    "id" TEXT NOT NULL,
    "stationId" TEXT NOT NULL,
    "timeWindow" TEXT NOT NULL,
    "crowdLevel" TEXT NOT NULL,
    "occupancyPercentEstimate" INTEGER,
    "classification" TEXT NOT NULL,
    "dataSource" TEXT NOT NULL,
    "lastUpdated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "crowd_observations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "service_alerts" (
    "id" TEXT NOT NULL,
    "lineId" TEXT NOT NULL,
    "stationId" TEXT,
    "severity" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "verificationStatus" TEXT NOT NULL,
    "dataSource" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3) NOT NULL,
    "lastUpdated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "service_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "accessibility_features" (
    "stationId" TEXT NOT NULL,
    "stepFreeAccess" BOOLEAN NOT NULL,
    "elevatorAvailable" BOOLEAN NOT NULL,
    "rampAvailable" BOOLEAN NOT NULL,
    "tactilePaving" BOOLEAN NOT NULL,
    "brailleSignage" BOOLEAN NOT NULL,
    "accessibleRestroom" BOOLEAN NOT NULL,
    "wheelchairGateWidthCm" INTEGER,
    "verificationStatus" TEXT NOT NULL,
    "dataSource" TEXT NOT NULL,
    "lastUpdated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "accessibility_features_pkey" PRIMARY KEY ("stationId")
);

-- CreateTable
CREATE TABLE "ai_conversations" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "language" TEXT NOT NULL DEFAULT 'en',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_messages" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "toolsUsed" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transport_modes" (
    "id" TEXT NOT NULL,
    "stationId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "connectionPoint" TEXT NOT NULL,
    "approximateDistanceKm" DOUBLE PRECISION NOT NULL,
    "estimatedDurationMinutes" INTEGER,
    "availabilityStatus" TEXT NOT NULL,
    "liveAvailabilitySupported" BOOLEAN NOT NULL DEFAULT false,
    "dataSource" TEXT NOT NULL,
    "lastUpdated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "transport_modes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_audit_logs" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT,
    "details" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_externalId_key" ON "users"("externalId");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_preferences_userId_key" ON "user_preferences"("userId");

-- CreateIndex
CREATE INDEX "stations_metroLineId_idx" ON "stations"("metroLineId");

-- CreateIndex
CREATE INDEX "stations_name_idx" ON "stations"("name");

-- CreateIndex
CREATE INDEX "station_aliases_alias_idx" ON "station_aliases"("alias");

-- CreateIndex
CREATE UNIQUE INDEX "station_aliases_stationId_alias_key" ON "station_aliases"("stationId", "alias");

-- CreateIndex
CREATE INDEX "station_connections_fromStationId_toStationId_idx" ON "station_connections"("fromStationId", "toStationId");

-- CreateIndex
CREATE INDEX "station_status_stationId_idx" ON "station_status"("stationId");

-- CreateIndex
CREATE INDEX "interchanges_stationId_idx" ON "interchanges"("stationId");

-- CreateIndex
CREATE INDEX "journey_searches_userId_createdAt_idx" ON "journey_searches"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "journey_segments_journeySearchId_idx" ON "journey_segments"("journeySearchId");

-- CreateIndex
CREATE INDEX "saved_routes_userId_idx" ON "saved_routes"("userId");

-- CreateIndex
CREATE INDEX "crowd_observations_stationId_idx" ON "crowd_observations"("stationId");

-- CreateIndex
CREATE INDEX "service_alerts_lineId_idx" ON "service_alerts"("lineId");

-- CreateIndex
CREATE INDEX "ai_messages_conversationId_idx" ON "ai_messages"("conversationId");

-- CreateIndex
CREATE INDEX "transport_modes_stationId_idx" ON "transport_modes"("stationId");

-- CreateIndex
CREATE INDEX "admin_audit_logs_actorId_createdAt_idx" ON "admin_audit_logs"("actorId", "createdAt");

-- AddForeignKey
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stations" ADD CONSTRAINT "stations_metroLineId_fkey" FOREIGN KEY ("metroLineId") REFERENCES "metro_lines"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_aliases" ADD CONSTRAINT "station_aliases_stationId_fkey" FOREIGN KEY ("stationId") REFERENCES "stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_connections" ADD CONSTRAINT "station_connections_fromStationId_fkey" FOREIGN KEY ("fromStationId") REFERENCES "stations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_connections" ADD CONSTRAINT "station_connections_toStationId_fkey" FOREIGN KEY ("toStationId") REFERENCES "stations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_connections" ADD CONSTRAINT "station_connections_metroLineId_fkey" FOREIGN KEY ("metroLineId") REFERENCES "metro_lines"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_status" ADD CONSTRAINT "station_status_stationId_fkey" FOREIGN KEY ("stationId") REFERENCES "stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interchanges" ADD CONSTRAINT "interchanges_stationId_fkey" FOREIGN KEY ("stationId") REFERENCES "stations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interchanges" ADD CONSTRAINT "interchanges_targetStationId_fkey" FOREIGN KEY ("targetStationId") REFERENCES "stations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_searches" ADD CONSTRAINT "journey_searches_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_segments" ADD CONSTRAINT "journey_segments_journeySearchId_fkey" FOREIGN KEY ("journeySearchId") REFERENCES "journey_searches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_routes" ADD CONSTRAINT "saved_routes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crowd_observations" ADD CONSTRAINT "crowd_observations_stationId_fkey" FOREIGN KEY ("stationId") REFERENCES "stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_alerts" ADD CONSTRAINT "service_alerts_lineId_fkey" FOREIGN KEY ("lineId") REFERENCES "metro_lines"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_alerts" ADD CONSTRAINT "service_alerts_stationId_fkey" FOREIGN KEY ("stationId") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accessibility_features" ADD CONSTRAINT "accessibility_features_stationId_fkey" FOREIGN KEY ("stationId") REFERENCES "stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_conversations" ADD CONSTRAINT "ai_conversations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_messages" ADD CONSTRAINT "ai_messages_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "ai_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
