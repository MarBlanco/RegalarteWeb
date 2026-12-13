import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" ADD COLUMN "shipping_package_weight_grams" numeric;
  ALTER TABLE "products" ADD COLUMN "shipping_package_length_cm" numeric;
  ALTER TABLE "products" ADD COLUMN "shipping_package_width_cm" numeric;
  ALTER TABLE "products" ADD COLUMN "shipping_package_height_cm" numeric;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" DROP COLUMN "shipping_package_weight_grams";
  ALTER TABLE "products" DROP COLUMN "shipping_package_length_cm";
  ALTER TABLE "products" DROP COLUMN "shipping_package_width_cm";
  ALTER TABLE "products" DROP COLUMN "shipping_package_height_cm";`)
}
