# Rafa's Pizzaria · site de pedidos

Site novo da Rafa's Pizzaria (delivery em Vargeão-SC, @rafas.pizzaria). O
cliente monta a pizza, coloca na sacola e o pedido chega pronto no WhatsApp da
pizzaria.

Endereço (depois de publicado no GitHub Pages):
`https://kauandiass18-sudo.github.io/Claude-project/rafaspizzaria/`

Prévia em arquivo único, que abre com dois cliques e sem internet:
`../rafaspizzaria-previa.html`. Dá para mandar direto para a Rafa's ver.

## Conceito: "Forno aceso"

- **Duas cores só: carvão e vermelho**, as duas cores principais da logo.
  O carvão é a noite (o forno só acende às 19h); o vermelho é o fogo. O site
  alterna entre as duas: topo, montador e rodapé no carvão; cardápio e
  horário no vermelho.
- No topo, brasas subindo, "RAFA'S" gigante vazado e a pizza girando.
- Efeito principal: **a pizza que se abre**. Conforme a pessoa rola a página,
  a pizza é cortada em 8, cresce de 25 para 35 cm e passa a 12 fatias. Depois
  metade vira brócolis (meio a meio) e a borda acende (borda recheada). Os
  preços aparecem junto, de R$ 35 a + R$ 10.
- Os 30 sabores têm desenho próprio, feito em código. No montador, a pizza é
  desenhada fatia por fatia: meio a meio, ⅓, borda e tamanho.

## O que o site faz

- Mostra "Forno aceso" ou "Fechado · abre hoje às 19h" pelo horário de
  Vargeão: no topo, no cabeçalho (ao rolar), na seção de horário, no fim da
  página e na sacola.
- **Cardápio**: começa pelos clássicos da casa (as pizzas com foto, com botão
  P ou G direto para a sacola), depois abas por categoria, busca por sabor ou
  ingrediente (sem precisar de acento) e a ficha do sabor com tamanho e borda.
- **Monte a sua**: salgada ou doce, tamanho, até 2 sabores na P e 3 na G,
  borda e observação. O preço é calculado na hora, item por item.
- **Sacola**: quantidades, entrega ou retirada, bairro com taxa,
  pagamento (Pix, cartão ou dinheiro com troco) e observações. O nome e o
  endereço ficam salvos no aparelho para o próximo pedido.
- **Pedido no WhatsApp**: a mensagem já sai formatada, com itens, sabores,
  borda, subtotal, entrega, total, nome, endereço, referência, pagamento e
  observação.

No celular:

- uma barra fixa no pé da tela chama para "Montar minha pizza"; quando há
  itens, ela vira "Ver sacola" com a quantidade e o total;
- as abas e a busca do cardápio ficam presas no topo enquanto a lista passa;
- no "Monte a sua", a pizza e o preço ficam presos no topo enquanto a pessoa
  escolhe os sabores;
- a ficha do sabor abre de baixo para cima, com o botão "Adicionar" sempre à
  vista.

Regra de preço: vale o preço da categoria mais cara entre os sabores
escolhidos, + R$ 5 por sabor a mais, + R$ 10 se tiver borda. Exemplo:
½ Calabresa + ½ Brócolis, grande, borda de cheddar = 65 + 5 + 10 = R$ 80.

## Como editar

Quase tudo fica em `assets/js/config.js`, com comentários:

| O quê | Onde no `config.js` |
|---|---|
| WhatsApp que recebe os pedidos | `whatsapp` (55 + DDD + número) e `whatsappExibicao` |
| Horário e dias | `horario` (0 = domingo … 6 = sábado) |
| Preços | `precos`, `saborExtra`, `borda.preco` |
| Sabores e ingredientes | `cardapio` (cada sabor: `id`, `nome`, `categoria`, `ingredientes`) |
| Quantos sabores por tamanho | `maxSabores` |
| Formas de pagamento | `pagamentos` |
| Taxa de entrega | `entrega.taxa` (uma taxa para a cidade) ou `entrega.bairros` (taxa por bairro) |
| Tempo de entrega | `entrega.tempo` (ex.: `"40 a 60 min"`) |
| Retirada no balcão | `entrega.retirada: true` e `entrega.enderecoRetirada` |
| Promoções | `promocoes` (vazio = a seção não aparece) |
| Depoimentos | `depoimentos` (só reais, copiados dos feedbacks do Instagram) |

O horário que aparece no relógio, na seção de horário e no rodapé, a forma de
pagamento e o número de sabores das perguntas frequentes já saem do
`config.js`. Alguns textos estão escritos direto no `index.html`. Se o horário,
os dias ou os preços mudarem, ajuste também (procure por "19h", "Quarta" e
"R$"):

- frase do topo ("O forno acende às 19h");
- descrição do link (`meta description` e `og:description`);
- preços da pizza que se abre (`data-contador`);
- "+ R$ 10" da borda no montador e na ficha do sabor;
- dias no rodapé ("Quarta a segunda", "Terça: fechado").

### Cores

As duas cores ficam no começo de `assets/css/style.css`, no `:root`. Todo o
resto (textos, linhas, botões, brilhos) sai delas:

| Variável | O que é | Hoje |
|---|---|---|
| `--a-fundo` | fundo carvão (maior parte do site) | `#110d0b` |
| `--a-tinta` | texto sobre o carvão | `#f7ece0` |
| `--a-acento` | destaques sobre o carvão | `#ff5a36` |
| `--a-botao` | botões principais | `#d63218` |
| `--b-fundo` | fundo vermelho (cardápio e horário) | `#b42d19` |
| `--b-tinta` | texto sobre o vermelho | `#fff3e6` |

Os vermelhos foram escurecidos o suficiente para o texto claro ficar legível
(contraste AA). Se trocar, confira a leitura no celular.

### Fotos

As fotos ficam em `assets/img/sabores/`. Cada pizza tem dois arquivos: o
grande, `nome.webp`, com 1200 px, e o menor, `nome-m.webp`, com 560 px. Os
dois são redondos e com fundo transparente.

Hoje são 6 fotos: calabresa, bacon, bacon com milho, brasileira, brócolis e uma
segunda calabresa, usada no fim da página (essa só tem o arquivo grande). Elas foram **geradas para a
apresentação**, não são as pizzas da Rafa's. Por isso o site mostra o aviso
"imagens ilustrativas".

Quando chegarem as fotos reais:

1. Fotografe de cima e recorte a pizza em círculo com fundo transparente.
   O "Remover fundo" do Canva serve.
2. Salve com o mesmo nome por cima das atuais.
3. Em `config.js`, mude `imagensIlustrativas` para `false`.

Para dar foto a outro sabor, inclua-o em `fotos` no `config.js`. Ele passa a
aparecer nos "Clássicos da casa".

### Prévia em arquivo único

Depois de mudar qualquer coisa, gere a prévia de novo:

```
python3 rafaspizzaria/build-previa.py
```

### Link do site

O endereço público aparece no `index.html`, nas linhas com "github.io". Ele é
usado na imagem que aparece quando alguém manda o link no WhatsApp
(`assets/img/og-image.jpg`). Se o site for para um domínio próprio, troque
essas linhas.

## Confirmar com a Rafa's antes de publicar

- [ ] Quantos sabores cabem em cada tamanho (hoje: **2 na P, 3 na G**).
- [ ] Formas de pagamento (hoje: Pix, cartão e dinheiro).
- [ ] Taxa e tempo de entrega. Hoje a sacola mostra "a confirmar" e a Rafa's
      combina no WhatsApp.
- [ ] Se tem retirada no balcão (hoje desligada).
- [ ] Meio a meio com sabores de categorias diferentes: o site cobra pela mais
      cara. Ex.: Calabresa + 5 Queijos na G = R$ 70 + R$ 5.
- [ ] Fotos reais das pizzas, para trocar as ilustrativas.
- [ ] Depoimentos dos destaques "Feedbacks" e "Clientes" do Instagram, para
      a seção de clientes.
- [ ] Promoções, se tiver.

## Arquivos

```
rafaspizzaria/
├── index.html            página
├── build-previa.py       gera ../rafaspizzaria-previa.html
└── assets/
    ├── css/style.css
    ├── js/config.js      dados da pizzaria (editar aqui)
    ├── js/app.js         funcionamento e desenhos dos sabores
    ├── js/vendor/        GSAP, ScrollTrigger e Lenis (animações)
    ├── fonts/            Bricolage Grotesque e Instrument Serif
    └── img/              logo, ícones, imagem de compartilhamento e fotos
```

Bibliotecas e fontes estão dentro da pasta: o site não depende de nenhum serviço
de fora para abrir.
Com "reduzir movimento" ligado no celular, as animações param e a pizza que se
abre vira uma sequência fixa.
