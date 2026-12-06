/*
 * Gera as peças de divulgação da Barbearia Santeles a partir do modelo.html:
 *   stories/geral.jpg e stories/<estilo>.jpg  (1080 × 1920, para o Instagram)
 *   cartaz-balcao.pdf (A5, para imprimir) e cartaz-balcao.png (prévia)
 *
 * Preços, estilos e contatos vêm do assets/js/config.js, e o endereço do QR
 * vem do <link rel="canonical"> do index.html. Mudou algo? Rode de novo:
 *
 *   node divulgacao/gerar.js
 *
 * Precisa de Node 18+ e do Playwright (npm i -D playwright && npx playwright install chromium).
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const raiz = path.resolve(__dirname, "..");
const saida = __dirname;

const html = fs.readFileSync(path.join(raiz, "index.html"), "utf8");
const canonico = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
if (!canonico) throw new Error("index.html sem <link rel=\"canonical\">");

// lê só a lista de estilos do config.js
const config = fs.readFileSync(path.join(raiz, "assets/js/config.js"), "utf8");
const janela = {};
new Function("window", config)(janela);
const estilos = (janela.SANTELES.servicos || []).map((s) => s.id);

// servidor local mínimo: o modelo carrega fontes e fotos por caminho relativo
const tipos = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml" };
const servidor = http.createServer((req, res) => {
  const arq = path.normalize(path.join(raiz, decodeURIComponent(req.url.split("?")[0])));
  if (!arq.startsWith(raiz + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.readFile(arq, (erro, dados) => {
    if (erro) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "Content-Type": tipos[path.extname(arq)] || "application/octet-stream" });
    res.end(dados);
  });
});

async function abrir(pagina, consulta) {
  const porta = servidor.address().port;
  await pagina.goto(`http://127.0.0.1:${porta}/divulgacao/modelo.html?${consulta}`);
  await pagina.waitForSelector("body[data-pronto], body[data-erro]");
  const estado = await pagina.evaluate(() => document.body.getAttribute("data-erro") || document.body.getAttribute("data-pronto"));
  if (estado !== "1") throw new Error(`${consulta}: ${estado}`);
}

servidor.listen(0, "127.0.0.1", async () => {
  const navegador = await chromium.launch();
  try {
    fs.mkdirSync(path.join(saida, "stories"), { recursive: true });
    const story = await navegador.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    for (const [nome, consulta] of [["geral", "peca=geral"], ...estilos.map((id) => [id, `peca=story&servico=${id}`])]) {
      await abrir(story, consulta);
      const arq = path.join(saida, "stories", nome + ".jpg");
      await story.screenshot({ path: arq, type: "jpeg", quality: 90 });
      console.log("ok  stories/" + nome + ".jpg");
    }

    const cartaz = await navegador.newPage({ viewport: { width: 560, height: 794 }, deviceScaleFactor: 2 });
    await abrir(cartaz, "peca=cartaz&site=" + encodeURIComponent(canonico));
    await cartaz.pdf({ path: path.join(saida, "cartaz-balcao.pdf"), width: "148mm", height: "210mm", printBackground: true, pageRanges: "1" });
    await cartaz.screenshot({ path: path.join(saida, "cartaz-balcao.png"), clip: { x: 0, y: 0, width: 559, height: 794 } });
    console.log("ok  cartaz-balcao.pdf e cartaz-balcao.png");
    console.log("QR aponta para: " + (await cartaz.getAttribute("#peca", "data-url")));
  } finally {
    await navegador.close();
    servidor.close();
  }
});
