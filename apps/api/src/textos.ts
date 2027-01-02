import { Hono } from 'hono';

/** Quem responde pelo app. Fica nas variáveis da Vercel, porque o repositório é público. */
export type Responsavel = { nome: string; contato: string };
export function lerResponsavel(env: Record<string, string | undefined> = process.env): Responsavel | null {
  const nome = env.RESPONSAVEL_NOME?.trim(), contato = env.RESPONSAVEL_EMAIL?.trim();
  return nome && contato && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contato) ? { nome, contato } : null;
}

/** Mude a data sempre que mudar o texto. */
const VERSAO = '1º de janeiro de 2027';
/** A tela de entrar do app repete esta idade. */
const IDADE_MINIMA = 16;
const SINAIS: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const limpo = (t: string) => t.replace(/[&<>"']/g, (c) => SINAIS[c]!);

const pagina = (titulo: string, corpo: string) => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo} · Bah, Café!</title>
<style>
body{margin:0;background:#faebdc;color:#3b2416;font:17px/1.6 system-ui,sans-serif}
main{max-width:680px;margin:0 auto;padding:32px 20px 64px}
h1{font-size:30px;line-height:1.2;margin:0 0 4px}h2{font-size:20px;margin:32px 0 6px}
p,ul{margin:0 0 12px}ul{padding-left:22px}a{color:#1f5575}
</style></head><body><main><h1>${titulo}</h1>${corpo}</main></body></html>`;

function privacidade(r: Responsavel) {
  const nome = limpo(r.nome), mail = limpo(r.contato);
  return pagina('Política de Privacidade', `
<p>Bah, Café! · Em vigor desde ${VERSAO}</p>
<p>Esta política explica quais dados o app usa, para quê, e como você apaga tudo.</p>
<h2>Quem responde pelos seus dados</h2>
<p>${nome} é o controlador dos dados. Contato para qualquer assunto de privacidade: <a href="mailto:${mail}">${mail}</a>.</p>
<h2>O que guardamos</h2>
<ul>
<li><b>Conta:</b> seu e-mail e o identificador da sua conta Google, para você entrar.</li>
<li><b>Perfil:</b> nome no jogo, avatar, time e preferências de avisos.</li>
<li><b>Jogo:</b> cafés visitados com dia e hora, precisão do GPS na visita, XP, missões e emblemas.</li>
<li><b>Sessão:</b> um código que mantém você conectado por até 90 dias.</li>
<li><b>Registro de falhas:</b> se o app falhar, recebemos a tela, a versão do app e do sistema e a descrição técnica do erro. Não vai junto quem você é nem onde está. Apagamos depois de 90 dias.</li>
<li><b>Avisos sobre cafés:</b> os problemas que você informa sobre um café da lista.</li>
</ul>
<h2>Biometria</h2>
<p>Entrar com biometria é opcional. Quem confere a digital ou o rosto é o seu celular: o app só recebe a resposta, sim ou não, e não guarda nem envia sua biometria.</p>
<h2>Localização</h2>
<p>O app só usa a localização com ele aberto e se você permitir. No aparelho, ela mostra os cafés perto de você. No check-in, a posição é enviada para conferir a distância até o café, e o servidor não a guarda. Se você estiver sem internet, a visita espera no aparelho até ser enviada.</p>
<p>A lista de visitas mostra em quais cafés você esteve e quando. Só você a vê no app.</p>
<h2>Para que usamos</h2>
<p>Para fazer o jogo funcionar: entrar na conta, confirmar visitas, contar pontos e guardar seu progresso. A base legal é a execução do contrato com você (Termos de Uso) e, para a localização, também a sua permissão no aparelho. Não vendemos dados, não mostramos anúncios e não usamos seus dados para publicidade.</p>
<h2>Com quem compartilhamos</h2>
<p>Só com os serviços que fazem o app funcionar:</p>
<ul>
<li><b>Google:</b> confirma o login.</li>
<li><b>Vercel:</b> executa o servidor. Registra dados técnicos de acesso, como o endereço IP.</li>
<li><b>Neon:</b> guarda o banco de dados.</li>
</ul>
<p>O servidor e o banco ficam em São Paulo. Essas empresas atuam em outros países e podem tratar dados técnicos fora do Brasil.</p>
<h2>Por quanto tempo</h2>
<p>Enquanto a conta existir. Ao excluir a conta, seus dados saem do banco na hora. Ficam só o total de pontos de cada bairro e os avisos sobre cafés, sem ligação com você. Cópias de segurança e registros técnicos dos serviços acima podem durar mais, por tempo limitado.</p>
<h2>Idade</h2>
<p>O app é para quem tem ${IDADE_MINIMA} anos ou mais. Se soubermos que uma conta é de alguém mais novo, vamos excluí-la com os dados dela. Para avisar, escreva para <a href="mailto:${mail}">${mail}</a>.</p>
<h2>Seus direitos</h2>
<p>Pela LGPD (Lei 13.709/2018), você pode pedir acesso, correção, cópia e exclusão dos dados, entre outros direitos.</p>
<ul>
<li>Corrigir nome, avatar e time: Perfil, no lápis.</li>
<li>Apagar o progresso ou excluir a conta: Perfil, em Configurações.</li>
<li>Outros pedidos, inclusive excluir a conta sem o app: <a href="mailto:${mail}">${mail}</a>.</li>
</ul>
<p>Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>
<h2>Mudanças</h2>
<p>Se esta política mudar, a data no início muda junto.</p>`);
}

function termos(r: Responsavel) {
  const nome = limpo(r.nome), mail = limpo(r.contato);
  return pagina('Termos de Uso', `
<p>Bah, Café! · Em vigor desde ${VERSAO}</p>
<p>Ao entrar no app, você aceita estes termos. Quem oferece o app é ${nome}, contato <a href="mailto:${mail}">${mail}</a>.</p>
<h2>O que é</h2>
<p>Um jogo gratuito para explorar as cafeterias de Porto Alegre. XP, emblemas e pontos de bairro só valem dentro do jogo: não têm valor em dinheiro nem dão direito a prêmio.</p>
<h2>Quem pode jogar</h2>
<p>Você precisa ter ${IDADE_MINIMA} anos ou mais. Se tiver menos de 18, leia estes termos com a pessoa responsável por você e jogue com a autorização dela.</p>
<h2>Sobre os cafés</h2>
<p>O jogo não tem vínculo com as cafeterias listadas. A lista vem de dados abertos e pode ter erros ou locais fechados. Confira antes de ir. Você pode avisar de um problema na página de cada café.</p>
<h2>Jogo limpo</h2>
<ul>
<li>Faça check-in só onde você estiver de verdade.</li>
<li>Não use localização falsa, automação ou falhas do app para ganhar pontos.</li>
<li>Não use nome ofensivo nem se passe por outra pessoa.</li>
</ul>
<p>Podemos corrigir pontos ou encerrar contas que desrespeitem estas regras.</p>
<h2>Cuide de você</h2>
<p>Preste atenção no caminho, respeite o espaço dos cafés e não jogue enquanto dirige.</p>
<h2>Funcionamento</h2>
<p>O app pode mudar, ficar fora do ar ou ser encerrado. Você pode parar de usar e excluir a conta quando quiser, em Configurações.</p>
<h2>Créditos</h2>
<p>Cafeterias: © Overture Maps. Ruas, bairros e parques: © OpenStreetMap contributors, sob a licença ODbL.</p>
<h2>Lei</h2>
<p>Valem as leis do Brasil. Nada aqui reduz os direitos que o Código de Defesa do Consumidor garante a você.</p>
<p>Veja também a <a href="/privacidade">Política de Privacidade</a>.</p>`);
}

export function criarTextos(responsavel: () => Responsavel | null = lerResponsavel) {
  const r = new Hono();
  for (const [caminho, texto] of [['/privacidade', privacidade], ['/termos', termos]] as const) {
    r.get(caminho, (c) => {
      const quem = responsavel();
      c.header('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'");
      if (quem) return c.html(texto(quem));
      // Sem responsável identificado, o texto não vale: melhor avisar do que publicar incompleto.
      c.header('Cache-Control', 'no-store');
      return c.html(pagina('Em preparação', '<p>Este texto ainda não foi publicado.</p>'), 503);
    });
  }
  return r;
}
