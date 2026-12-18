import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddServiceSlug1724000001000 implements MigrationInterface {
  name = 'AddServiceSlug1724000001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "services" ADD COLUMN IF NOT EXISTS "slug" character varying(180)`);
    await queryRunner.query(`
      WITH base AS (
        SELECT id, name,
          COALESCE(NULLIF(regexp_replace(lower(trim(name)), '[^a-z0-9]+', '-', 'g'), ''), 'service') AS base_slug,
          ROW_NUMBER() OVER (
            PARTITION BY COALESCE(NULLIF(regexp_replace(lower(trim(name)), '[^a-z0-9]+', '-', 'g'), ''), 'service')
            ORDER BY "createdAt", id
          ) AS rn
        FROM "services"
      )
      UPDATE "services" s
      SET "slug" = CASE WHEN base.rn = 1 THEN base.base_slug ELSE base.base_slug || '-' || base.rn END
      FROM base
      WHERE s.id = base.id AND (s."slug" IS NULL OR s."slug" = '')
    `);
    await queryRunner.query(`ALTER TABLE "services" ALTER COLUMN "slug" SET NOT NULL`);
    await queryRunner.query(`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'UQ_services_slug') THEN ALTER TABLE "services" ADD CONSTRAINT "UQ_services_slug" UNIQUE ("slug"); END IF; END $$`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "services" DROP CONSTRAINT IF EXISTS "UQ_services_slug"`);
    await queryRunner.query(`ALTER TABLE "services" DROP COLUMN IF EXISTS "slug"`);
  }
}
