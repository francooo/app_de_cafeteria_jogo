"""Desenha a cidade inteira e corta em quadros de 1024 px, em três níveis (1, 2 e 4 pixels por unidade).

    python scripts/mapa/desenhar.py <pasta do baixar.sh> [x,y,lado saida.png]

Precisa de Pillow, Playwright e do Google Chrome. Com o segundo argumento, desenha só um pedaço, para conferir.
"""
import base64, functools, http.server, io, json, sys, threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent.parent
OSM = Path(sys.argv[1]).resolve()
SAIDA = RAIZ / 'apps/mobile/assets/mapa'
FONTES = {'/': AQUI / 'desenho.html', '/desenho.json': OSM / 'desenho.json',
          '/original.webp': RAIZ / 'design/imagens/cenarios/mapa-porto-alegre.webp'}


class Servidor(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        f = FONTES.get(self.path)
        self.send_response(200 if f else 404); self.end_headers()
        if f: self.wfile.write(f.read_bytes())


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Servidor)
threading.Thread(target=srv.serve_forever, daemon=True).start()


def gravar(img, nivel, i, j):
    img.convert('RGB').save(SAIDA / f'{nivel}_{i}_{j}.webp', quality=66, method=5)
    return nivel, i, j


with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    pg = b.new_page()
    pg.set_default_timeout(120_000)
    pg.goto(f'http://127.0.0.1:{srv.server_port}/')
    n = pg.evaluate("""async () => { const n = preparar(await (await fetch('/desenho.json')).json());
        window.original = await createImageBitmap(await (await fetch('/original.webp')).blob()); return n }""")
    print(n, 'enfeites', flush=True)

    def quadro(x, y, lado, escala=4):
        r = pg.evaluate('([x, y, l, e]) => quadro(x, y, l, window.original, e)', [x, y, lado, escala])
        return Image.open(io.BytesIO(base64.b64decode(r))).convert('RGBA')

    if len(sys.argv) > 2:
        x, y, lado = map(int, sys.argv[2].split(','))
        quadro(x, y, lado).convert('RGB').save(sys.argv[3])
        sys.exit()

    SAIDA.mkdir(exist_ok=True)
    for f in SAIDA.glob('*.webp'):
        f.unlink()
    menores, tarefas = {}, []
    with ThreadPoolExecutor(6) as ex:
        # Os níveis detalhados existem só onde há cidade; em volta, basta o nível 1.
        aneis = json.loads((OSM / 'desenho.json').read_text(encoding='utf8'))['terra']
        caixas = [(min(p[0] for p in r), min(p[1] for p in r), max(p[0] for p in r), max(p[1] for p in r)) for t in aneis for r in t]
        tem = lambda x, y, l: any(a < x + l and c > x and b < y + l and d > y for a, b, c, d in caixas)
        for j in range(-3, 5):
            for i in range(-2, 4):
                if not tem(i * 1024, j * 1024, 1024):
                    tarefas.append(ex.submit(gravar, quadro(i * 1024, j * 1024, 1024, 1), 1, i, j))
        for j in range(-4, 12):
            for i in range(-4, 12):
                if not tem(i // 4 * 1024, j // 4 * 1024, 1024):
                    continue
                q = quadro(i * 256, j * 256, 256)
                if tem(i * 256, j * 256, 256):
                    tarefas.append(ex.submit(gravar, q, 4, i, j))
                for nivel, parte in ((2, 2), (1, 4)):
                    lado = 1024 // parte
                    m = menores.setdefault((nivel, i // parte, j // parte), Image.new('RGBA', (1024, 1024)))
                    m.paste(q.resize((lado, lado), Image.Resampling.LANCZOS), (i % parte * lado, j % parte * lado))
        tarefas += [ex.submit(gravar, m, *k) for k, m in menores.items()]
        feitos = sorted(f.result() for f in tarefas)
    b.close()

linhas = ''.join(f"  {{ nivel: {n}, i: {i}, j: {j}, img: require('../../assets/mapa/{n}_{i}_{j}.webp') }},\n" for n, i, j in feitos)
(RAIZ / 'apps/mobile/src/mapa/quadros.ts').write_text(
    '// Gerado por scripts/mapa/desenhar.py. Cada quadro tem 1024 px e cobre 1024 / nivel unidades do mapa.\n'
    'export type Quadro = { nivel: 1 | 2 | 4; i: number; j: number; img: number };\n\n'
    f'export const QUADROS: Quadro[] = [\n{linhas}];\n', encoding='utf8', newline='\n')
print(len(feitos), 'quadros,', round(sum(f.stat().st_size for f in SAIDA.iterdir()) / 2**20, 1), 'MB')
