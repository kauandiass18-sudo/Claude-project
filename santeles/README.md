# Barbearia Santeles · Página de agendamento

Página da **Barbearia Santeles** (Faxinal dos Guedes – SC) para o cliente
marcar o corte: escolhe o estilo, o dia e o horário, e o pedido chega pronto no
**WhatsApp da barbearia**, onde o horário é confirmado.

Não tem login, banco de dados nem pagamento. Feita em **HTML, CSS e JavaScript
puro**, sem build: basta publicar a pasta. As bibliotecas de animação (GSAP,
ScrollTrigger e Lenis) e as fontes vão dentro da pasta, sem depender de CDN.

Endereço no GitHub Pages: <https://kauandiass18-sudo.github.io/Claude-project/santeles/>

Visual: asfalto escuro com grão de impressão, papel creme e um único destaque,
o laranja `#FF5B1F` de spray. Anton nos títulos, Instrument Serif itálico na
palavra de destaque, Space Grotesk nos textos e Space Mono nos detalhes de
comanda. O poste de barbearia listrado é a marca e gira mais rápido quando a
página rola. A seção clara "A casa" entra e sai num degradê em meio-tom, como o
fade de um corte.

---

## Antes de divulgar: confirmar com a barbearia

| O quê | Como está | Onde mudar |
| --- | --- | --- |
| **Horário de atendimento** | Suposição: segunda a sábado, 09:00 às 19:00, de 30 em 30 min, domingo fechado. Não constava nas artes. | `config.js → agenda` |
| **Nevou completo** | Sem preço nas artes: aparece como "Sob consulta" e, na comanda, "A combinar". | `config.js → servicos` |
| **Endereço** | "Rua São Pedro, Casa 2". Uma das artes diz "Rua São Pedro, 2". | `config.js → endereco` e `index.html` |
| **Fotos** | As fotos de freestyle, pigmentação, luzes e nevou e a do barbeiro saíram das 5 artes que o Instagram marca como "Conteúdo de IA". A selfie do barbeiro parece real; as dos cortes podem ter sido geradas ou editadas. A foto do topo veio de um post comum. Trocar pelas fotos reais de clientes. | `assets/img/` |
| **Endereço do site** | Os links dos stories e o QR do cartaz apontam para o endereço do GitHub Pages abaixo e só funcionam depois que a página estiver publicada nele. | `index.html → canonical` |
| **Link do mapa** | Busca pelo endereço no Google Maps. Se a barbearia tiver o link exato, colar no lugar. | `config.js → mapa` |

Nada foi inventado: nome do barbeiro, depoimentos, formas de pagamento e preço
de barba não aparecem porque não foram informados.

## Roteiro da página

| # | Seção | Âncora | Função |
| --- | --- | --- | --- |
| 1 | Topo | `#topo` | "Corte na régua, hora marcada.", foto do corte, selo "Corte R$ 35" e botão de agendar. Ao rolar, cada camada sai num ritmo |
| 2 | Fita e manifesto | `#manifesto` | Letreiro corrido e o motivo de agendar (o texto acende com a rolagem) |
| 3 | Estilos e preços | `#estilos` | Cartazes colados com preço. No computador a galeria corre de lado enquanto a página rola; no celular, arrasta. "Quero esse" já põe o estilo na comanda |
| 4 | Agendamento | `#agendar` | 4 passos (estilo, dia, horário, nome) e a comanda que se preenche ao vivo |
| 5 | Depoimentos | — | Fica escondida até existirem depoimentos reais |
| 6 | A casa | `#casa` | Foto do barbeiro, placa da rua e botões Como chegar, WhatsApp e Instagram |
| 7 | Dúvidas | `#duvidas` | 3 perguntas: confirmação do horário, preço do nevou e como remarcar |
| 8 | Chamada final e rodapé | — | Último botão de agendar, endereço e contatos |

No celular, uma barra fixa com **Agendar horário** e o WhatsApp aparece depois
do topo e some no agendamento e no fim da página.

## Como funciona o agendamento

O cliente monta a comanda e toca em **Enviar pelo WhatsApp**. Abre a conversa
com a barbearia já com a mensagem escrita:

```
Olá! Quero agendar um horário na Barbearia Santeles.

*Estilo:* Corte + Freestyle (R$ 50)
*Dia:* terça-feira, 08/12
*Horário:* 11:00
*Nome:* João

Pode confirmar pra mim?
```

- O horário é de **preferência**: o site não reserva vagas (não há sistema por
  trás). A barbearia confirma ou sugere outro horário na conversa. A página
  avisa isso no topo, na comanda e nas dúvidas.
- Dias fechados e horários que já passaram (com a antecedência configurada) não
  aparecem.
- O nome fica guardado no navegador do cliente para a próxima vez.
- Observação (opcional) vai junto na mensagem, por exemplo "levo foto de referência".

## Onde editar

| Arquivo | O que contém |
| --- | --- |
| `assets/js/config.js` | WhatsApp, Instagram, endereço, link do mapa, estilos e preços, agenda e depoimentos |
| `index.html` | Textos da página, perguntas frequentes e SEO (título, descrição, dados para o Google) |
| `assets/css/style.css` | Cores (em `:root`), tipografia e layout |
| `assets/js/app.js` | Comportamento: monta cartazes e agenda, gera a mensagem, medição e animações |
| `divulgacao/` | Stories e cartaz de balcão, gerados a partir do `config.js` |

### Estilos e preços

Em `config.js → servicos`. O preço muda sozinho nos cartazes, na lista do
agendamento, na comanda, na mensagem e no selo "Corte R$ 35" do topo.
`preco: null` mostra "Sob consulta". `foto: null` vira um cartaz só de texto
(como o do Corte), e `frase` é a frase pequena desse cartaz (hoje, "Qualidade e
estilo para você.", das artes da barbearia).

Se os preços mudarem, ajuste também dois textos fixos do `index.html`: a
`description` (linha do Google) e o `priceRange` dos dados estruturados. E rode
o gerador do [kit de divulgação](#kit-de-divulgação) para atualizar stories e cartaz.

### Agenda

Em `config.js → agenda`:

- `diasFechados`: `0` = domingo, `1` = segunda … `6` = sábado.
- `abre`, `fecha` e `intervaloMin`: o último horário oferecido é `fecha` menos o intervalo.
- `diasAFrente`: quantos dias aparecem para escolher (padrão 14).
- `antecedenciaMin`: hoje, só aparecem horários a partir de agora + esse tempo.
- `porDia`: horário diferente em um dia, ex.: `porDia: { 6: { abre: "08:00", fecha: "17:00" } }`.
- `pausa`: intervalo sem atendimento, ex.: `pausa: { inicio: "12:00", fim: "13:30" }`.

### Depoimentos

Só depoimentos **reais**, em `config.js → depoimentos`:
`{ nome: "João", texto: "Melhor degradê da cidade." }`. Com a lista vazia, a
seção não aparece.

### Fotos

Cada foto tem duas versões em `assets/img/`: `.webp` (a que o navegador usa) e
`.jpg` (reserva). Para trocar, substitua os dois arquivos mantendo o nome, ou
use outro nome e atualize `foto`, `largura` e `altura` em `config.js`.

| Arquivo | Onde aparece |
| --- | --- |
| `corte` | Topo, miniatura do Corte no agendamento e stories |
| `freestyle`, `pigmentacao`, `luzes`, `nevou` | Cartazes, miniaturas e stories |
| `barbeiro` | Seção "A casa" |
| `og-image.jpg` | Prévia do link quando compartilhado no WhatsApp e redes (1200×630) |
| `icone-192.png`, `icone-512.png`, `apple-touch-icon.png` | Ícone quando a página é salva na tela inicial do celular |

Trocou alguma foto de estilo? Rode o gerador do kit para refazer os stories.

## Links prontos para stories e bio

Acrescente `?servico=` ao endereço para abrir a página com o estilo já
escolhido, e `#agendar` para ir direto ao agendamento. Valores: `corte`,
`freestyle`, `pigmentacao`, `luzes`, `nevou`. Os links completos de cada story
estão no [kit de divulgação](#kit-de-divulgação).

Para a bio do Instagram:

```
https://kauandiass18-sudo.github.io/Claude-project/santeles/?utm_source=instagram&utm_medium=bio
```

## Medição de conversões

A página envia eventos para o `dataLayer` (Google Tag Manager) e, se existir,
para o `gtag` (GA4). Nenhum script de terceiros vem instalado: adicione o GTM ou
o GA4 no `<head>` quando a barbearia decidir, com o aviso de cookies que for
exigido. Nome e observação do cliente nunca entram nos eventos.

| Evento | Quando | Parâmetros |
| --- | --- | --- |
| `generate_lead` | Toque em "Enviar pelo WhatsApp" com a comanda completa | `metodo`, `servico`, `currency`, `value` (sem `value` quando o preço é "a combinar") |
| `agendamento_incompleto` | Toque em enviar faltando algo | `campos` (ex.: `dia,hora`) |
| `escolher_estilo` | "Quero esse" num cartaz | `servico`, `local` |
| `contato_whatsapp` | Qualquer link de WhatsApp fora do agendamento | `local` (`casa`, `final`, `rodape`, `barra`) |
| `como_chegar` | Botões de mapa | `local` |
| `abrir_instagram` | Links do Instagram | `local` |

Os links do kit levam `utm_source` e `utm_medium`, então o GA4 separa sozinho
quem veio dos stories e quem veio do QR do balcão.

## Kit de divulgação

Em `divulgacao/`, prontos para usar:

| Arquivo | Para quê |
| --- | --- |
| `stories/geral.jpg` | Story de lançamento: "agora dá pra agendar pelo site", com a tabela de preços |
| `stories/corte.jpg` … `stories/nevou.jpg` | Um story por estilo, com foto, preço e chamada |
| `cartaz-balcao.pdf` | Cartaz A5 para o balcão, com QR que abre direto o agendamento |
| `cartaz-balcao.png` | Prévia do cartaz |

**Postar um story:** suba a imagem, toque em figurinhas, escolha **Link** e cole
o link do estilo. Ponha a figurinha no espaço livre logo abaixo de "Agende pelo
link". Os textos e a chamada ficam fora das áreas que o Instagram cobre.

```
geral        https://kauandiass18-sudo.github.io/Claude-project/santeles/?utm_source=instagram&utm_medium=stories#agendar
corte        https://kauandiass18-sudo.github.io/Claude-project/santeles/?servico=corte&utm_source=instagram&utm_medium=stories#agendar
freestyle    https://kauandiass18-sudo.github.io/Claude-project/santeles/?servico=freestyle&utm_source=instagram&utm_medium=stories#agendar
pigmentacao  https://kauandiass18-sudo.github.io/Claude-project/santeles/?servico=pigmentacao&utm_source=instagram&utm_medium=stories#agendar
luzes        https://kauandiass18-sudo.github.io/Claude-project/santeles/?servico=luzes&utm_source=instagram&utm_medium=stories#agendar
nevou        https://kauandiass18-sudo.github.io/Claude-project/santeles/?servico=nevou&utm_source=instagram&utm_medium=stories#agendar
```

**Imprimir o cartaz:** A5 em tamanho real (100%, sem "ajustar à página"), de
preferência em papel 180 g ou mais. Em A4, imprima em tamanho real e corte. Antes
de colar, teste o QR com a câmera do celular.

**Atualizar as peças** depois de mudar preços, estilos, fotos ou o endereço do
site (o QR usa o `canonical` do `index.html`):

```bash
cd santeles
node divulgacao/gerar.js
```

Precisa de Node 18+ e do Playwright (`npm i -D playwright` e
`npx playwright install chromium`). O desenho fica em `divulgacao/modelo.html`.

## Ícones e Google

- `site.webmanifest` e os ícones `icone-192.png` e `icone-512.png`: ao salvar a
  página na tela inicial do celular, aparece o poste da marca com o nome Santeles.
- `sitemap.xml`: envie no [Google Search Console](https://search.google.com/search-console)
  depois de publicar.
- `robots.txt` só vale quando a pasta estiver na raiz de um domínio próprio. No
  endereço do GitHub Pages ele é ignorado, e o sitemap vai pelo Search Console.
- Para quem procura "barbearia em Faxinal dos Guedes", o que mais pesa é o
  **Perfil da Empresa no Google** (o cartão do Google Maps). Vale criar ou
  revisar o perfil com o mesmo endereço, telefone e fotos, e colocar o link
  desta página como site e como link de agendamento.

## Prévia em um arquivo só

```bash
cd santeles
python3 build-previa.py
```

Gera `../santeles-previa.html`, com CSS, JavaScript, fontes e fotos embutidos.
Abre direto no navegador, sem servidor e sem internet. Rode de novo depois de
qualquer mudança.

## Publicar

A pasta já está no formato do GitHub Pages deste repositório. Se for usar um
domínio próprio, troque o endereço em `index.html` nas tags `canonical`,
`og:url`, `og:image` e nos dados estruturados.

## Acessibilidade e desempenho

- Respeita **Reduzir movimento**: sem animações, tudo visível de cara.
- Sem JavaScript, a página continua legível e, no lugar do agendamento, aparece o link direto do WhatsApp.
- Escolhas do agendamento são campos de formulário de verdade (teclado e leitor de tela).
- Fotos em WebP com tamanho definido (sem pulo de layout) e carregamento tardio fora do topo.

## Licenças

Fontes Anton, Instrument Serif, Space Grotesk e Space Mono: SIL Open Font
License (textos em `assets/fonts/`). GSAP e ScrollTrigger 3.12.5: licença
padrão gratuita da GreenSock. Lenis 1.1.13: MIT. QR Code Generator 1.4.4
(Kazuhiko Arase), usado só no kit: MIT. "QR Code" é marca registrada da DENSO
WAVE.
