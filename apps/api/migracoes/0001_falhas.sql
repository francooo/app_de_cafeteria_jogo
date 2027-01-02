CREATE TABLE "falha" (
	"id" text PRIMARY KEY NOT NULL,
	"origem" text NOT NULL,
	"versao" text NOT NULL,
	"sistema" text NOT NULL,
	"tela" text NOT NULL,
	"mensagem" text NOT NULL,
	"pilha" text NOT NULL,
	"vezes" integer DEFAULT 1 NOT NULL,
	"primeira_em" timestamp with time zone NOT NULL,
	"ultima_em" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "falha_ultima" ON "falha" USING btree ("ultima_em");--> statement-breakpoint
CREATE VIEW "public"."falhas_recentes" AS (select to_char(ultima_em at time zone 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI') as ultima_vez, vezes, origem, versao, sistema, tela, mensagem, pilha
  from falha where ultima_em > now() - interval '30 days' order by ultima_em desc);