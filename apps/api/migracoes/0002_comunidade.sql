CREATE TABLE "bloqueio" (
	"pessoa_id" uuid NOT NULL,
	"bloqueada_id" uuid NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bloqueio_pessoa_id_bloqueada_id_pk" PRIMARY KEY("pessoa_id","bloqueada_id"),
	CONSTRAINT "bloqueio_outra_pessoa" CHECK ("bloqueio"."bloqueada_id" <> "bloqueio"."pessoa_id")
);
--> statement-breakpoint
CREATE TABLE "comentario" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"publicacao_id" uuid NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"chave_idempotencia" uuid NOT NULL,
	"texto" text NOT NULL,
	"escondido_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "comentario_idempotencia" UNIQUE("pessoa_id","chave_idempotencia"),
	CONSTRAINT "comentario_texto" CHECK (char_length("comentario"."texto") <= 140 and btrim("comentario"."texto") <> '')
);
--> statement-breakpoint
CREATE TABLE "denuncia" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"publicacao_id" uuid,
	"comentario_id" uuid,
	"denunciada_id" uuid,
	"motivo" text NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "denuncia_publicacao" UNIQUE("publicacao_id","pessoa_id"),
	CONSTRAINT "denuncia_comentario" UNIQUE("comentario_id","pessoa_id"),
	CONSTRAINT "denuncia_denunciada" UNIQUE("denunciada_id","pessoa_id"),
	CONSTRAINT "denuncia_um_alvo" CHECK (num_nonnulls("denuncia"."publicacao_id", "denuncia"."comentario_id", "denuncia"."denunciada_id") = 1),
	CONSTRAINT "denuncia_outra_pessoa" CHECK ("denuncia"."denunciada_id" <> "denuncia"."pessoa_id"),
	CONSTRAINT "denuncia_motivo" CHECK ("denuncia"."motivo" in ('ofensa', 'golpe', 'falsa', 'outro'))
);
--> statement-breakpoint
CREATE TABLE "publicacao" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"chave_idempotencia" uuid NOT NULL,
	"texto" text NOT NULL,
	"cafe_id" text,
	"ilustracao" text,
	"escondida_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "publicacao_idempotencia" UNIQUE("pessoa_id","chave_idempotencia"),
	CONSTRAINT "publicacao_texto" CHECK (char_length("publicacao"."texto") <= 180 and btrim("publicacao"."texto") <> '')
);
--> statement-breakpoint
CREATE TABLE "reacao" (
	"publicacao_id" uuid NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reacao_publicacao_id_pessoa_id_pk" PRIMARY KEY("publicacao_id","pessoa_id")
);
--> statement-breakpoint
ALTER TABLE "bloqueio" ADD CONSTRAINT "bloqueio_pessoa_id_pessoa_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bloqueio" ADD CONSTRAINT "bloqueio_bloqueada_id_pessoa_id_fk" FOREIGN KEY ("bloqueada_id") REFERENCES "public"."pessoa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comentario" ADD CONSTRAINT "comentario_publicacao_id_publicacao_id_fk" FOREIGN KEY ("publicacao_id") REFERENCES "public"."publicacao"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comentario" ADD CONSTRAINT "comentario_pessoa_id_pessoa_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "denuncia" ADD CONSTRAINT "denuncia_pessoa_id_pessoa_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "denuncia" ADD CONSTRAINT "denuncia_publicacao_id_publicacao_id_fk" FOREIGN KEY ("publicacao_id") REFERENCES "public"."publicacao"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "denuncia" ADD CONSTRAINT "denuncia_comentario_id_comentario_id_fk" FOREIGN KEY ("comentario_id") REFERENCES "public"."comentario"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "denuncia" ADD CONSTRAINT "denuncia_denunciada_id_pessoa_id_fk" FOREIGN KEY ("denunciada_id") REFERENCES "public"."pessoa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "publicacao" ADD CONSTRAINT "publicacao_pessoa_id_pessoa_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "publicacao" ADD CONSTRAINT "publicacao_cafe_id_cafe_id_fk" FOREIGN KEY ("cafe_id") REFERENCES "public"."cafe"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reacao" ADD CONSTRAINT "reacao_publicacao_id_publicacao_id_fk" FOREIGN KEY ("publicacao_id") REFERENCES "public"."publicacao"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reacao" ADD CONSTRAINT "reacao_pessoa_id_pessoa_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bloqueio_bloqueada" ON "bloqueio" USING btree ("bloqueada_id");--> statement-breakpoint
CREATE INDEX "comentario_publicacao" ON "comentario" USING btree ("publicacao_id","criado_em");--> statement-breakpoint
CREATE INDEX "denuncia_pessoa" ON "denuncia" USING btree ("pessoa_id");--> statement-breakpoint
CREATE INDEX "publicacao_feed" ON "publicacao" USING btree ("criado_em","id");--> statement-breakpoint
CREATE INDEX "publicacao_cafe" ON "publicacao" USING btree ("cafe_id","criado_em");--> statement-breakpoint
CREATE INDEX "reacao_pessoa" ON "reacao" USING btree ("pessoa_id");