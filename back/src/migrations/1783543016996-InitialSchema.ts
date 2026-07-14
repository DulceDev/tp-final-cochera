import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1783543016996 implements MigrationInterface {
    name = 'InitialSchema1783543016996'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."vehicles_type_enum" AS ENUM('CAR', 'MOTORCYCLE', 'PICKUP')`);
        await queryRunner.query(`CREATE TYPE "public"."vehicles_status_enum" AS ENUM('ACTIVE', 'BLOCKED')`);
        await queryRunner.query(`CREATE TABLE "vehicles" ("id" SERIAL NOT NULL, "licensePlate" character varying NOT NULL, "ownerName" character varying NOT NULL, "type" "public"."vehicles_type_enum" NOT NULL, "status" "public"."vehicles_status_enum" NOT NULL DEFAULT 'ACTIVE', CONSTRAINT "UQ_79a273823977d25c7523162cd5a" UNIQUE ("licensePlate"), CONSTRAINT "PK_18d8646b59304dce4af3a9e35b6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."parking_spots_status_enum" AS ENUM('AVAILABLE', 'OUT_OF_SERVICE')`);
        await queryRunner.query(`CREATE TABLE "parking_spots" ("id" SERIAL NOT NULL, "number" integer NOT NULL, "status" "public"."parking_spots_status_enum" NOT NULL DEFAULT 'AVAILABLE', CONSTRAINT "UQ_6d57ec6a52887c765afa42a76ab" UNIQUE ("number"), CONSTRAINT "PK_e0b54c8ecaf56846b47ef1f32f8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."subscriptions_status_enum" AS ENUM('ACTIVE', 'COMPLETED')`);
        await queryRunner.query(`CREATE TABLE "subscriptions" ("id" SERIAL NOT NULL, "startDate" TIMESTAMP WITH TIME ZONE NOT NULL, "endDate" TIMESTAMP WITH TIME ZONE NOT NULL, "amountDue" numeric(10,2) NOT NULL, "status" "public"."subscriptions_status_enum" NOT NULL DEFAULT 'ACTIVE', "vehicle_id" integer NOT NULL, "spot_id" integer NOT NULL, CONSTRAINT "PK_a87248d73155605cf782be9ee5e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."parking_sessions_status_enum" AS ENUM('ACTIVE', 'COMPLETED')`);
        await queryRunner.query(`CREATE TABLE "parking_sessions" ("id" SERIAL NOT NULL, "entryTime" TIMESTAMP WITH TIME ZONE NOT NULL, "exitTime" TIMESTAMP WITH TIME ZONE, "amountDue" numeric(10,2), "status" "public"."parking_sessions_status_enum" NOT NULL DEFAULT 'ACTIVE', "vehicle_id" integer NOT NULL, "spot_id" integer NOT NULL, "subscription_id" integer, CONSTRAINT "PK_3e965188d8b19a33232c3972b22" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."rates_vehicletype_enum" AS ENUM('CAR', 'MOTORCYCLE', 'PICKUP')`);
        await queryRunner.query(`CREATE TABLE "rates" ("id" SERIAL NOT NULL, "vehicleType" "public"."rates_vehicletype_enum" NOT NULL, "hourlyRate" numeric(10,2) NOT NULL, "monthlyRate" numeric(10,2) NOT NULL, CONSTRAINT "UQ_b733064cbef26124f2e0c1b4716" UNIQUE ("vehicleType"), CONSTRAINT "PK_2c804ed4019b80ce48eedba5cec" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_2a533acaa979a8a061d8f7decde" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_bb675820f3027ecea872132f793" FOREIGN KEY ("spot_id") REFERENCES "parking_spots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "parking_sessions" ADD CONSTRAINT "FK_cf0c504ea503ea443e9e55724c1" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "parking_sessions" ADD CONSTRAINT "FK_f1ada1bc514cc7bd3ab71f58b2e" FOREIGN KEY ("spot_id") REFERENCES "parking_spots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "parking_sessions" ADD CONSTRAINT "FK_0fcf5dd57b24a02a89ab1e80bda" FOREIGN KEY ("subscription_id") REFERENCES "subscriptions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "parking_sessions" DROP CONSTRAINT "FK_0fcf5dd57b24a02a89ab1e80bda"`);
        await queryRunner.query(`ALTER TABLE "parking_sessions" DROP CONSTRAINT "FK_f1ada1bc514cc7bd3ab71f58b2e"`);
        await queryRunner.query(`ALTER TABLE "parking_sessions" DROP CONSTRAINT "FK_cf0c504ea503ea443e9e55724c1"`);
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_bb675820f3027ecea872132f793"`);
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_2a533acaa979a8a061d8f7decde"`);
        await queryRunner.query(`DROP TABLE "rates"`);
        await queryRunner.query(`DROP TYPE "public"."rates_vehicletype_enum"`);
        await queryRunner.query(`DROP TABLE "parking_sessions"`);
        await queryRunner.query(`DROP TYPE "public"."parking_sessions_status_enum"`);
        await queryRunner.query(`DROP TABLE "subscriptions"`);
        await queryRunner.query(`DROP TYPE "public"."subscriptions_status_enum"`);
        await queryRunner.query(`DROP TABLE "parking_spots"`);
        await queryRunner.query(`DROP TYPE "public"."parking_spots_status_enum"`);
        await queryRunner.query(`DROP TABLE "vehicles"`);
        await queryRunner.query(`DROP TYPE "public"."vehicles_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."vehicles_type_enum"`);
    }

}
