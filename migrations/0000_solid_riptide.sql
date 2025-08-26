CREATE TABLE "investments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" varchar NOT NULL,
	"investor_name" text,
	"amount" numeric(15, 2) NOT NULL,
	"created_at" varchar DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"sector" text NOT NULL,
	"description" text NOT NULL,
	"location" text NOT NULL,
	"investment_amount" numeric(15, 2) NOT NULL,
	"timeline" integer NOT NULL,
	"expected_roi" numeric(5, 2) NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" varchar DEFAULT now() NOT NULL
);
