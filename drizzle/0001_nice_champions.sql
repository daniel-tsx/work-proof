CREATE TABLE "profiles" (
	"user_id" text PRIMARY KEY NOT NULL,
	"role" text,
	"company" text,
	"preferred_tone" text DEFAULT 'professional' NOT NULL,
	"default_review_cycle_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_default_review_cycle_id_review_cycles_id_fk" FOREIGN KEY ("default_review_cycle_id") REFERENCES "public"."review_cycles"("id") ON DELETE set null ON UPDATE no action;