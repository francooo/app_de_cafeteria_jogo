CREATE TABLE "aviso" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"tipo" text NOT NULL,
	"dados" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"lido_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cafe" (
	"id" text PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"bairro" text NOT NULL,
	"endereco" text,
	"latitude" double precision NOT NULL,
	"longitude" double precision NOT NULL,
	"ativo" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cafe_qr" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"cafe_id" text NOT NULL,
	"revogado_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "checkin" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"cafe_id" text NOT NULL,
	"chave_idempotencia" uuid NOT NULL,
	"visitado_em" timestamp with time zone NOT NULL,
	"recebido_em" timestamp with time zone DEFAULT now() NOT NULL,
	"dia_local" date NOT NULL,
	"hora_local" integer NOT NULL,
	"metodo" text NOT NULL,
	"precisao_metros" double precision,
	"xp" integer NOT NULL,
	"pontos" integer NOT NULL,
	"resultado" jsonb NOT NULL,
	"apagado_em" timestamp with time zone,
	CONSTRAINT "checkin_um_por_dia" UNIQUE("pessoa_id","cafe_id","dia_local"),
	CONSTRAINT "checkin_idempotencia" UNIQUE("pessoa_id","chave_idempotencia"),
	CONSTRAINT "checkin_metodo" CHECK ("checkin"."metodo" in ('gps', 'qr'))
);
--> statement-breakpoint
CREATE TABLE "codigo_login" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"codigo_hash" text NOT NULL,
	"tentativas" integer DEFAULT 0 NOT NULL,
	"expira_em" timestamp with time zone NOT NULL,
	"usado_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "emblema_ganho" (
	"pessoa_id" uuid NOT NULL,
	"emblema" text NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "emblema_ganho_pessoa_id_emblema_pk" PRIMARY KEY("pessoa_id","emblema")
);
--> statement-breakpoint
CREATE TABLE "missao_paga" (
	"pessoa_id" uuid NOT NULL,
	"missao" text NOT NULL,
	"periodo" date NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "missao_paga_pessoa_id_missao_periodo_pk" PRIMARY KEY("pessoa_id","missao","periodo")
);
--> statement-breakpoint
CREATE TABLE "pessoa" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"google_sub" text,
	"nome" text,
	"time" text,
	"avatar" text DEFAULT 'perfil' NOT NULL,
	"xp" integer DEFAULT 0 NOT NULL,
	"avisa_missoes" boolean DEFAULT true NOT NULL,
	"avisa_batalha" boolean DEFAULT true NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pessoa_email_unique" UNIQUE("email"),
	CONSTRAINT "pessoa_google_sub_unique" UNIQUE("google_sub"),
	CONSTRAINT "pessoa_nome_tamanho" CHECK (char_length("pessoa"."nome") between 2 and 14),
	CONSTRAINT "pessoa_xp_positivo" CHECK ("pessoa"."xp" >= 0)
);
--> statement-breakpoint
CREATE TABLE "pontos_semana" (
	"semana" date NOT NULL,
	"bairro" text NOT NULL,
	"pontos" integer DEFAULT 0 NOT NULL,
	"atingido_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pontos_semana_semana_bairro_pk" PRIMARY KEY("semana","bairro")
);
--> statement-breakpoint
CREATE TABLE "problema_cafe" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cafe_id" text NOT NULL,
	"pessoa_id" uuid,
	"motivo" text NOT NULL,
	"resolvido_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessao" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"pessoa_id" uuid NOT NULL,
	"expira_em" timestamp with time zone NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "aviso" ADD CONSTRAINT "aviso_pessoa_id_pessoa_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cafe_qr" ADD CONSTRAINT "cafe_qr_cafe_id_cafe_id_fk" FOREIGN KEY ("cafe_id") REFERENCES "public"."cafe"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "checkin" ADD CONSTRAINT "checkin_pessoa_id_pessoa_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "checkin" ADD CONSTRAINT "checkin_cafe_id_cafe_id_fk" FOREIGN KEY ("cafe_id") REFERENCES "public"."cafe"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "emblema_ganho" ADD CONSTRAINT "emblema_ganho_pessoa_id_pessoa_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "missao_paga" ADD CONSTRAINT "missao_paga_pessoa_id_pessoa_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "problema_cafe" ADD CONSTRAINT "problema_cafe_cafe_id_cafe_id_fk" FOREIGN KEY ("cafe_id") REFERENCES "public"."cafe"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "problema_cafe" ADD CONSTRAINT "problema_cafe_pessoa_id_pessoa_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoa"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessao" ADD CONSTRAINT "sessao_pessoa_id_pessoa_id_fk" FOREIGN KEY ("pessoa_id") REFERENCES "public"."pessoa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "aviso_pessoa" ON "aviso" USING btree ("pessoa_id","criado_em");--> statement-breakpoint
CREATE INDEX "cafe_bairro" ON "cafe" USING btree ("bairro");--> statement-breakpoint
CREATE INDEX "cafe_qr_cafe" ON "cafe_qr" USING btree ("cafe_id");--> statement-breakpoint
CREATE INDEX "codigo_login_email" ON "codigo_login" USING btree ("email","criado_em");--> statement-breakpoint
CREATE INDEX "sessao_pessoa" ON "sessao" USING btree ("pessoa_id");