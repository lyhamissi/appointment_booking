"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InitialSchema1724000000000 = void 0;
class InitialSchema1724000000000 {
    constructor() {
        this.name = 'InitialSchema1724000000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "btree_gist"`);
        await queryRunner.query(`CREATE TYPE "public"."appointments_status_enum" AS ENUM('PENDING','CONFIRMED','CANCELLED')`);
        await queryRunner.query(`CREATE TYPE "public"."enquiries_status_enum" AS ENUM('NEW','READ','CLOSED')`);
        await queryRunner.query(`CREATE TABLE "customers" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "fullName" character varying(150) NOT NULL, "email" character varying(150) NOT NULL, "phone" character varying(30) NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_customers_email" UNIQUE ("email"), CONSTRAINT "PK_customers" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "services" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying(150) NOT NULL, "description" text NOT NULL DEFAULT '', "duration" integer NOT NULL, "price" numeric(10,2) NOT NULL, "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_services_name" UNIQUE ("name"), CONSTRAINT "PK_services" PRIMARY KEY ("id"), CONSTRAINT "CHK_services_duration" CHECK ("duration" > 0), CONSTRAINT "CHK_services_price" CHECK ("price" >= 0))`);
        await queryRunner.query(`CREATE TABLE "appointments" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "customerId" uuid NOT NULL, "serviceId" uuid NOT NULL, "appointmentDate" date NOT NULL, "startTime" time NOT NULL, "endTime" time NOT NULL, "status" "public"."appointments_status_enum" NOT NULL DEFAULT 'PENDING', "notes" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_appointments" PRIMARY KEY ("id"), CONSTRAINT "FK_appointments_customer" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE CASCADE, CONSTRAINT "FK_appointments_service" FOREIGN KEY ("serviceId") REFERENCES "services"("id") ON DELETE CASCADE)`);
        await queryRunner.query(`CREATE INDEX "IDX_appointments_date_time" ON "appointments" ("appointmentDate", "startTime")`);
        await queryRunner.query(`CREATE TABLE "enquiries" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying(150) NOT NULL, "email" character varying(150) NOT NULL, "subject" character varying(200) NOT NULL, "message" text NOT NULL, "status" "public"."enquiries_status_enum" NOT NULL DEFAULT 'NEW', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_enquiries" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "admins" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "email" character varying(150) NOT NULL, "passwordHash" character varying(255) NOT NULL, "name" character varying(150) NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_admins_email" UNIQUE ("email"), CONSTRAINT "PK_admins" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE OR REPLACE FUNCTION make_slot(p_date date, p_start time, p_end time) RETURNS tstzrange LANGUAGE sql IMMUTABLE AS $$ SELECT tstzrange((p_date::text || ' ' || p_start::text)::timestamptz, (p_date::text || ' ' || p_end::text)::timestamptz, '[)') $$`);
        await queryRunner.query(`ALTER TABLE "appointments" ADD COLUMN "slot" tstzrange GENERATED ALWAYS AS (make_slot("appointmentDate", "startTime", "endTime")) STORED`);
        await queryRunner.query(`ALTER TABLE "appointments" ADD CONSTRAINT "EXCL_appointment_no_overlap" EXCLUDE USING gist ("serviceId" WITH =, "slot" WITH &&) WHERE ("status" <> 'CANCELLED')`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "appointments" DROP CONSTRAINT "EXCL_appointment_no_overlap"`);
        await queryRunner.query(`ALTER TABLE "appointments" DROP COLUMN "slot"`);
        await queryRunner.query(`DROP FUNCTION IF EXISTS make_slot(date, time, time)`);
        await queryRunner.query(`DROP TABLE "admins"`);
        await queryRunner.query(`DROP TABLE "enquiries"`);
        await queryRunner.query(`DROP INDEX "IDX_appointments_date_time"`);
        await queryRunner.query(`DROP TABLE "appointments"`);
        await queryRunner.query(`DROP TABLE "services"`);
        await queryRunner.query(`DROP TABLE "customers"`);
        await queryRunner.query(`DROP TYPE "public"."enquiries_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."appointments_status_enum"`);
    }
}
exports.InitialSchema1724000000000 = InitialSchema1724000000000;
