-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "grassroots";

-- CreateEnum
CREATE TYPE "grassroots"."match_status" AS ENUM ('SCHEDULED', 'LIVE', 'PAUSED', 'COMPLETED', 'CANCELLED', 'POSTPONED');

-- CreateEnum
CREATE TYPE "grassroots"."period_type" AS ENUM ('REGULAR', 'EXTRA_TIME', 'PENALTY_SHOOTOUT');

-- CreateEnum
CREATE TYPE "grassroots"."user_role" AS ENUM ('ADMIN', 'USER');

-- CreateEnum
CREATE TYPE "grassroots"."subscription_tier" AS ENUM ('free', 'premium');

-- CreateEnum
CREATE TYPE "grassroots"."position_code" AS ENUM ('GK', 'CB', 'RCB', 'LCB', 'SW', 'RB', 'LB', 'RWB', 'LWB', 'CDM', 'RDM', 'LDM', 'CM', 'RCM', 'LCM', 'CAM', 'RAM', 'LAM', 'RM', 'LM', 'RW', 'LW', 'RF', 'LF', 'CF', 'ST', 'SS', 'AM', 'DM', 'WM', 'WB', 'FB', 'SUB', 'BENCH');

-- CreateEnum
CREATE TYPE "grassroots"."event_kind" AS ENUM ('goal', 'assist', 'key_pass', 'save', 'interception', 'tackle', 'foul', 'penalty', 'free_kick', 'ball_out', 'own_goal', 'formation_change', 'yellow_card', 'red_card', 'corner', 'offside', 'shot_on_target', 'shot_off_target', 'clearance', 'block', 'cross', 'header');

-- CreateTable
CREATE TABLE "grassroots"."users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "first_name" TEXT,
    "last_name" TEXT,
    "role" "grassroots"."user_role" NOT NULL DEFAULT 'USER',
    "subscription_tier" "grassroots"."subscription_tier" NOT NULL DEFAULT 'free',
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grassroots"."user_settings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "display_name" TEXT,
    "notification_prefs" JSONB,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grassroots"."teams" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "home_kit_primary" VARCHAR(7),
    "home_kit_secondary" VARCHAR(7),
    "away_kit_primary" VARCHAR(7),
    "away_kit_secondary" VARCHAR(7),
    "logo_url" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "is_opponent" BOOLEAN NOT NULL DEFAULT false,
    "default_duration_mins" INTEGER,
    "default_period_format" TEXT,
    "default_lineup_size" INTEGER,

    CONSTRAINT "teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grassroots"."players" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "full_name" TEXT NOT NULL,
    "squad_number" INTEGER,
    "dob" DATE,
    "notes" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "preferred_pos" "grassroots"."position_code",

    CONSTRAINT "players_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grassroots"."matches" (
    "match_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "season_id" UUID NOT NULL,
    "kickoff_ts" TIMESTAMPTZ(6) NOT NULL,
    "competition" TEXT,
    "home_team_id" UUID NOT NULL,
    "away_team_id" UUID NOT NULL,
    "venue" TEXT,
    "duration_mins" INTEGER NOT NULL DEFAULT 50,
    "period_format" TEXT NOT NULL DEFAULT 'quarter',
    "home_score" INTEGER NOT NULL DEFAULT 0,
    "away_score" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "matches_pkey" PRIMARY KEY ("match_id")
);

-- CreateTable
CREATE TABLE "grassroots"."events" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "match_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "period_number" INTEGER,
    "clock_ms" INTEGER,
    "kind" "grassroots"."event_kind" NOT NULL,
    "team_id" UUID,
    "player_id" UUID,
    "notes" TEXT,
    "sentiment" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grassroots"."awards" (
    "award_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "season_id" UUID NOT NULL,
    "player_id" UUID NOT NULL,
    "category" TEXT NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "awards_pkey" PRIMARY KEY ("award_id")
);

-- CreateTable
CREATE TABLE "grassroots"."lineup" (
    "match_id" UUID NOT NULL,
    "player_id" UUID NOT NULL,
    "start_min" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "end_min" DOUBLE PRECISION,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "position" "grassroots"."position_code" NOT NULL,
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "pitch_x" DECIMAL(5,2),
    "pitch_y" DECIMAL(5,2),
    "substitution_reason" VARCHAR(100),

    CONSTRAINT "lineup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grassroots"."match_awards" (
    "match_award_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "match_id" UUID NOT NULL,
    "player_id" UUID NOT NULL,
    "category" TEXT NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "match_awards_pkey" PRIMARY KEY ("match_award_id")
);

-- CreateTable
CREATE TABLE "grassroots"."seasons" (
    "season_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "label" TEXT NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "is_current" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "seasons_pkey" PRIMARY KEY ("season_id")
);

-- CreateTable
CREATE TABLE "grassroots"."player_teams" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "player_id" UUID NOT NULL,
    "team_id" UUID NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "player_teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grassroots"."match_state" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "match_id" UUID NOT NULL,
    "status" "grassroots"."match_status" NOT NULL DEFAULT 'SCHEDULED',
    "current_period" INTEGER,
    "current_period_type" "grassroots"."period_type",
    "match_started_at" TIMESTAMPTZ(6),
    "match_ended_at" TIMESTAMPTZ(6),
    "total_elapsed_seconds" INTEGER NOT NULL DEFAULT 0,
    "active_since" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "match_state_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grassroots"."match_periods" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "match_id" UUID NOT NULL,
    "period_number" INTEGER NOT NULL,
    "period_type" "grassroots"."period_type" NOT NULL DEFAULT 'REGULAR',
    "started_at" TIMESTAMPTZ(6),
    "ended_at" TIMESTAMPTZ(6),
    "duration_seconds" INTEGER,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "match_periods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grassroots"."viewer_links" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" TEXT NOT NULL,
    "match_id" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "viewer_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grassroots"."default_lineups" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "team_id" UUID NOT NULL,
    "formation_data" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "created_by_user_id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "deleted_by_user_id" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "default_lineups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grassroots"."position_zones" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "position_code" "grassroots"."position_code" NOT NULL,
    "zone_name" VARCHAR(50) NOT NULL,
    "min_x" DECIMAL(5,2) NOT NULL,
    "max_x" DECIMAL(5,2) NOT NULL,
    "min_y" DECIMAL(5,2) NOT NULL,
    "max_y" DECIMAL(5,2) NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "position_zones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grassroots"."live_formations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "match_id" UUID NOT NULL,
    "start_min" DECIMAL(5,2) NOT NULL,
    "end_min" DECIMAL(5,2),
    "formation_data" JSONB NOT NULL,
    "substitution_reason" VARCHAR(100),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by_user_id" UUID NOT NULL,

    CONSTRAINT "live_formations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "grassroots"."users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_settings_user_id_key" ON "grassroots"."user_settings"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "lineup_match_id_player_id_start_min_key" ON "grassroots"."lineup"("match_id", "player_id", "start_min");

-- CreateIndex
CREATE UNIQUE INDEX "match_awards_match_id_category_key" ON "grassroots"."match_awards"("match_id", "category");

-- CreateIndex
CREATE UNIQUE INDEX "seasons_label_created_by_user_id_key" ON "grassroots"."seasons"("label", "created_by_user_id");

-- CreateIndex
CREATE UNIQUE INDEX "player_teams_player_id_team_id_start_date_key" ON "grassroots"."player_teams"("player_id", "team_id", "start_date");

-- CreateIndex
CREATE UNIQUE INDEX "match_state_match_id_key" ON "grassroots"."match_state"("match_id");

-- CreateIndex
CREATE UNIQUE INDEX "match_periods_match_id_period_number_period_type_key" ON "grassroots"."match_periods"("match_id", "period_number", "period_type");

-- CreateIndex
CREATE UNIQUE INDEX "viewer_links_code_key" ON "grassroots"."viewer_links"("code");

-- CreateIndex
CREATE UNIQUE INDEX "default_lineups_team_id_created_by_user_id_key" ON "grassroots"."default_lineups"("team_id", "created_by_user_id");

-- CreateIndex
CREATE UNIQUE INDEX "live_formations_match_id_start_min_key" ON "grassroots"."live_formations"("match_id", "start_min");

-- AddForeignKey
ALTER TABLE "grassroots"."user_settings" ADD CONSTRAINT "user_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "grassroots"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."teams" ADD CONSTRAINT "teams_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."teams" ADD CONSTRAINT "teams_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."players" ADD CONSTRAINT "players_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."players" ADD CONSTRAINT "players_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."matches" ADD CONSTRAINT "matches_away_team_id_fkey" FOREIGN KEY ("away_team_id") REFERENCES "grassroots"."teams"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "grassroots"."matches" ADD CONSTRAINT "matches_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."matches" ADD CONSTRAINT "matches_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."matches" ADD CONSTRAINT "matches_home_team_id_fkey" FOREIGN KEY ("home_team_id") REFERENCES "grassroots"."teams"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "grassroots"."matches" ADD CONSTRAINT "matches_season_id_fkey" FOREIGN KEY ("season_id") REFERENCES "grassroots"."seasons"("season_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "grassroots"."events" ADD CONSTRAINT "events_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."events" ADD CONSTRAINT "events_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."events" ADD CONSTRAINT "events_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "grassroots"."matches"("match_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "grassroots"."events" ADD CONSTRAINT "events_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "grassroots"."teams"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "grassroots"."awards" ADD CONSTRAINT "awards_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."awards" ADD CONSTRAINT "awards_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."awards" ADD CONSTRAINT "awards_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "grassroots"."players"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "grassroots"."awards" ADD CONSTRAINT "awards_season_id_fkey" FOREIGN KEY ("season_id") REFERENCES "grassroots"."seasons"("season_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "grassroots"."lineup" ADD CONSTRAINT "lineup_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."lineup" ADD CONSTRAINT "lineup_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."lineup" ADD CONSTRAINT "lineup_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "grassroots"."matches"("match_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "grassroots"."lineup" ADD CONSTRAINT "lineup_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "grassroots"."players"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "grassroots"."match_awards" ADD CONSTRAINT "match_awards_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."match_awards" ADD CONSTRAINT "match_awards_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."match_awards" ADD CONSTRAINT "match_awards_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "grassroots"."matches"("match_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "grassroots"."match_awards" ADD CONSTRAINT "match_awards_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "grassroots"."players"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "grassroots"."seasons" ADD CONSTRAINT "seasons_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."seasons" ADD CONSTRAINT "seasons_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."player_teams" ADD CONSTRAINT "player_teams_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."player_teams" ADD CONSTRAINT "player_teams_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."player_teams" ADD CONSTRAINT "player_teams_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "grassroots"."players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."player_teams" ADD CONSTRAINT "player_teams_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "grassroots"."teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."match_state" ADD CONSTRAINT "match_state_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "grassroots"."matches"("match_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."match_state" ADD CONSTRAINT "match_state_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."match_state" ADD CONSTRAINT "match_state_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."match_periods" ADD CONSTRAINT "match_periods_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "grassroots"."matches"("match_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."match_periods" ADD CONSTRAINT "match_periods_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."match_periods" ADD CONSTRAINT "match_periods_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."viewer_links" ADD CONSTRAINT "viewer_links_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "grassroots"."matches"("match_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."viewer_links" ADD CONSTRAINT "viewer_links_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."viewer_links" ADD CONSTRAINT "viewer_links_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."default_lineups" ADD CONSTRAINT "default_lineups_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "grassroots"."teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."default_lineups" ADD CONSTRAINT "default_lineups_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."default_lineups" ADD CONSTRAINT "default_lineups_deleted_by_user_id_fkey" FOREIGN KEY ("deleted_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grassroots"."live_formations" ADD CONSTRAINT "live_formations_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "grassroots"."matches"("match_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "grassroots"."live_formations" ADD CONSTRAINT "live_formations_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "grassroots"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

