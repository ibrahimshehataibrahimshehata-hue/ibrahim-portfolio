import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "video_files" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"note" varchar,
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "videos" ADD COLUMN "file_id" integer;
  ALTER TABLE "_videos_v" ADD COLUMN "version_file_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "video_files_id" integer;
  CREATE INDEX "video_files_updated_at_idx" ON "video_files" USING btree ("updated_at");
  CREATE INDEX "video_files_created_at_idx" ON "video_files" USING btree ("created_at");
  CREATE UNIQUE INDEX "video_files_filename_idx" ON "video_files" USING btree ("filename");
  ALTER TABLE "videos" ADD CONSTRAINT "videos_file_id_video_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."video_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_videos_v" ADD CONSTRAINT "_videos_v_version_file_id_video_files_id_fk" FOREIGN KEY ("version_file_id") REFERENCES "public"."video_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_video_files_fk" FOREIGN KEY ("video_files_id") REFERENCES "public"."video_files"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "videos_file_idx" ON "videos" USING btree ("file_id");
  CREATE INDEX "_videos_v_version_version_file_idx" ON "_videos_v" USING btree ("version_file_id");
  CREATE INDEX "payload_locked_documents_rels_video_files_id_idx" ON "payload_locked_documents_rels" USING btree ("video_files_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "video_files" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "video_files" CASCADE;
  ALTER TABLE "videos" DROP CONSTRAINT "videos_file_id_video_files_id_fk";
  
  ALTER TABLE "_videos_v" DROP CONSTRAINT "_videos_v_version_file_id_video_files_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_video_files_fk";
  
  DROP INDEX "videos_file_idx";
  DROP INDEX "_videos_v_version_version_file_idx";
  DROP INDEX "payload_locked_documents_rels_video_files_id_idx";
  ALTER TABLE "videos" DROP COLUMN "file_id";
  ALTER TABLE "_videos_v" DROP COLUMN "version_file_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "video_files_id";`)
}
