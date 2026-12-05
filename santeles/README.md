# Barbearia Santeles · Página de agendamento

Página da **Barbearia Santeles** (Faxinal dos Guedes – SC) para o cliente
marcar o corte: escolhe o estilo, o dia e o horário, e o pedido chega pronto no
**WhatsApp da barbearia**, onde o horário é confirmado.

Não tem login, banco de dados nem pagamento. Feita em **HTML, CSS e JavaScript
puro**, sem build: basta publicar a pasta. As bibliotecas de animação (GSAP,
ScrollTrigger e Lenis) e as fontes vão dentro da pasta, sem depender de CDN.

Endereço no GitHub Pages: <https://kauandiass18-sudo.github.io/Claude-project/santeles/>

Visual: asfalto escuro com grão de impressão, papel creme e laranja `#FF5B1F`
(a cor das artes da barbearia). Anton nos títulos, Instrument Serif itálico na
palavra de destaque, Space Grotesk nos textos e Space Mono nos detalhes de
comanda. O poste de barbearia listrado é a marca.

---

## Antes de divulgar: confirmar com a barbearia

| O quê | Como está | Onde mudar |
| --- | --- | --- |
| **Horário de atendimento** | Suposição: segunda a sábado, 09:00 às 19:00, de 30 em 30 min, domingo fechado. Não constava nas artes. | `config.js → agenda` |
| **Nevou completo** | Sem preço nas artes: aparece como "Sob consulta" e, na comanda, "A combinar". | `config.js → servicos` |
| **Endereço** | "Rua São Pedro, Casa 2". Uma das artes diz "Rua São Pedro, 2". | `config.js → endereco` e `index.html` |
| **Fotos dos estilos** | As 4 fotos de freestyle, pigmentação, luzes e nevou vieram de artes marcadas como "Conteúdo de IA" no Instagram. Trocar por fotos reais de clientes. | `assets/img/` |
| **Link do mapa** | Busca pelo endereço no Google Maps. Se a barbearia tiver o link exato, colar no lugar. | `config.js → mapa` |

Nada foi inventado: nome do barbeiro, depoimentos, formas de pagamento e preço
de barba não aparecem porque não foram informados.

## Roteiro da página

| # | Seção | Âncora | Função |
| --- | --- | --- | --- |
| 1 | Topo | `#topo` | "Corte na régua, hora marcada.", foto do corte, selo "Corte R$ 35" e botão de agendar |
| 2 | Fita e manifesto | `#manifesto` | Letreiro corrido e o motivo de agendar (o texto acende com a rolagem) |
| 3 | Estilos e preços | `#estilos` | Cartazes colados com preço. No computador a galeria corre de lado enquanto a página rola; no celular, arrasta. "Quero esse" já põe o estilo na comanda |
| 4 | Agendamento | `#agendar` | 4 passos (estilo, dia, horário, nome) e a comanda que se preenche ao vivo |
| 5 | Depoimentos | — | Fica escondida até existirem depoimentos reais |
| 6 | A casa | `#casa` | Foto do barbeiro, placa da rua e botões Como chegar, WhatsApp e Instagram |
| 7 | Dúvidas | `#duvidas` | 6 perguntas frequentes |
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
  avisa isso no topo, no passo do horário, na comanda e nas dúvidas.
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
| `assets/js/app.js` | Comportamento: monta cartazes e agenda, gera a mensagem, animações |

### Estilos e preços

Em `config.js → servicos`. O preço muda sozinho nos cartazes, na lista do
agendamento, na comanda, na mensagem e no selo "Corte R$ 35" do topo.
`preco: null` mostra "Sob consulta". `foto: null` vira um cartaz só de texto
(como o do Corte).

Se os preços mudarem, ajuste também dois textos fixos do `index.html`: a
`description` (linha do Google) e o `priceRange` dos dados estruturados.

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
| `corte` | Topo e miniatura do Corte no agendamento |
| `freestyle`, `pigmentacao`, `luzes`, `nevou` | Cartazes e miniaturas |
| `barbeiro` | Seção "A casa" |
| `og-image.jpg` | Prévia do link quando compartilhado no WhatsApp e redes (1200×630) |

## Links prontos para stories e bio

Acrescente `?servico=` ao endereço para abrir a página com o estilo já
escolhido, e `#agendar` para ir direto ao agendamento:

```
https://kauandiass18-sudo.github.io/Claude-project/santeles/?servico=freestyle#agendar
```

Valores: `corte`, `freestyle`, `pigmentacao`, `luzes`, `nevou`.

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
padrão gratuita da GreenSock. Lenis 1.1.13: MIT.
