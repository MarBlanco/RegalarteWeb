import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_withdrawal_requests_status" AS ENUM('pending', 'handled');
  CREATE TABLE "withdrawal_requests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order_number" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"reason" varchar,
  	"status" "enum_withdrawal_requests_status" DEFAULT 'pending' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "withdrawal_requests_id" integer;
  CREATE INDEX "withdrawal_requests_order_number_idx" ON "withdrawal_requests" USING btree ("order_number");
  CREATE INDEX "withdrawal_requests_updated_at_idx" ON "withdrawal_requests" USING btree ("updated_at");
  CREATE INDEX "withdrawal_requests_created_at_idx" ON "withdrawal_requests" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_withdrawal_requests_fk" FOREIGN KEY ("withdrawal_requests_id") REFERENCES "public"."withdrawal_requests"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_withdrawal_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("withdrawal_requests_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "withdrawal_requests" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "withdrawal_requests" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_withdrawal_requests_fk";
  
  DROP INDEX "payload_locked_documents_rels_withdrawal_requests_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "withdrawal_requests_id";
  DROP TYPE "public"."enum_withdrawal_requests_status";`)
}
