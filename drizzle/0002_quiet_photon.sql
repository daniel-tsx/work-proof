ALTER TABLE "profiles" ADD COLUMN "capture_reminder_cadence" text DEFAULT 'weekly' NOT NULL;--> statement-breakpoint
CREATE INDEX "profiles_default_review_cycle_id_idx" ON "profiles" USING btree ("default_review_cycle_id");--> statement-breakpoint
CREATE INDEX "projects_user_id_idx" ON "projects" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "review_cycles_user_id_idx" ON "review_cycles" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "wins_user_date_idx" ON "wins" USING btree ("user_id","win_date");--> statement-breakpoint
CREATE INDEX "wins_project_id_idx" ON "wins" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "wins_review_cycle_id_idx" ON "wins" USING btree ("review_cycle_id");--> statement-breakpoint
CREATE INDEX "generated_docs_user_id_idx" ON "generated_docs" USING btree ("user_id");