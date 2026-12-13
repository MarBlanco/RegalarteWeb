import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_orders_tracking_carrier" AS ENUM('cargo', 'correo_argentino', 'other');
  ALTER TABLE "orders" ADD COLUMN "tracking_carrier" "enum_orders_tracking_carrier";
  ALTER TABLE "orders" ADD COLUMN "tracking_code" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "orders" DROP COLUMN "tracking_carrier";
  ALTER TABLE "orders" DROP COLUMN "tracking_code";
  DROP TYPE "public"."enum_orders_tracking_carrier";`)
}
