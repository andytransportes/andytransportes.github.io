# Andy Transportes
Site estático para GitHub Pages.

## Paleta de cores

| Cor | Hex | Uso no site |
| --- | --- | --- |
| Azul profundo | `#081A2D` | Sobreposição em fotos e fundos escurecidos. |
| Azul-marinho | `#10263D` | Texto principal, fundos escuros e início do degradê padrão. |
| Azul do botão | `#176B9E` | Fundo do botão Orçamento e ponto final do degradê sobre esse botão. |
| Azul dos links | `#176A9B` | Links no conteúdo. |
| Azul médio | `#2988C1` | Contorno de foco e transição no degradê padrão. |
| Azul claro | `#5CADD5` | Destaques e transição no degradê de Orçamento. |
| Azul-gelo | `#C9ECFF` | Destaques sobre fotos e transição no degradê de Orçamento. |
| Azul muito claro | `#E4F3FB` | Transição para branco no degradê padrão. |
| Branco | `#FFFFFF` | Fundo geral, texto do botão e início do degradê de Orçamento. |
| Cinza azulado | `#526475` | Texto secundário e separadores da trilha de navegação. |
| Cinza claro | `#DCE5EB` | Bordas e divisórias. |
| Cinza de fundo | `#F4F6F8` | Fundos de apoio. |

No menu, o sublinhado ativo vai da esquerda para a direita. Nos links comuns, começa no azul-marinho e termina no branco. Em **Orçamento**, começa no branco e termina no azul do botão. Nos cards do submenu **Segmentos**, começa no branco, passa pelos azuis da paleta e termina no azul profundo. O mesmo sublinhado aparece ao passar o mouse e ao navegar pelo teclado.

## Prévia local no VS Code

Abra a pasta do projeto no VS Code e execute no terminal integrado:

```sh
python3 -m http.server 8716 --bind 127.0.0.1
```

Acesse [http://127.0.0.1:8716/](http://127.0.0.1:8716/). As rotas de pasta, como `/galeria/`, abrem o `index.html` correspondente. Salve e recarregue o navegador para ver as alterações. Para recarregar automaticamente, use a extensão Live Server do VS Code e abra o `index.html` pela opção **Open with Live Server**.

## Conteúdo editável

- `data/clients.json` reúne os clientes em ordem alfabética. A propriedade `logo` aponta para um arquivo local.
- `data/home-gallery.json` controla a seleção da home. Em telas amplas ela aparece em grade e em telas menores vira um carrossel. `data/gallery.json` controla a grade da página Galeria. Os arquivos aceitam uma entrada como `{"src":"assets/foto.webp","alt":"Descrição da foto","caption":"Operação"}`. Use `illustrative: true` nas imagens conceituais.
- Na Galeria, adicione `instagramUrl` com o endereço de uma publicação ou Reel público. Com `src`, a imagem ganha um link para a publicação. Uma entrada sem `src` incorpora a publicação quando ela permite embeds. Essa seleção editorial serve de reserva para a galeria automática. A home usa sua própria lista com imagens.

## Fotos do acervo

Em `sobre/index.html`, há dois elementos `figure.history-frame`. O primeiro fica à direita e o segundo à esquerda em telas amplas. Coloque os arquivos em `assets/imagens/` e insira uma imagem em cada `figure`. Troque a legenda provisória pela descrição da foto.

```html
<figure class="history-frame">
  <img src="../assets/imagens/foto-do-acervo.webp" alt="Descrição da fotografia" loading="lazy">
  <figcaption>Legenda da fotografia</figcaption>
</figure>
```

## Configuração dos canais de orçamento

Edite `assets/config.js` na raiz do projeto.

| Campo | Valor |
| --- | --- |
| `whatsapp` | Número da empresa com DDI e DDD, apenas dígitos, por exemplo `5511999999999`. |
| `instagram` | URL pública do perfil, por exemplo `https://www.instagram.com/nomedoperfil/`. Para a atualização automática da galeria, siga a seção abaixo. |
| `listmonkWebhook` | Endpoint HTTPS de cadastro. O endereço do projeto é `https://brasuela.spousalspy.store/contato`. |
| `turnstileSiteKey` | Chave pública do widget Cloudflare Turnstile. Autorize o hostname do site na configuração do widget. |

O formulário envia ao webhook um `POST` com `Content-Type: application/json` e corpo `{"form":"contato-whatsapp-andy","name":"Nome","email":"nome@exemplo.com","turnstileToken":"TOKEN_TEMPORARIO"}`. Se o webhook estiver em outro domínio, configure o CORS para permitir a origem do site, os métodos `OPTIONS` e `POST` e o cabeçalho `Content-Type`. Para testar na prévia, inclua também `http://127.0.0.1:8716` nas origens permitidas.

A ação do widget é `contato-whatsapp-andy`. O webhook deve validar o token e a ação com o Turnstile, escolher a lista pelo campo `form` e autenticar-se com o ListMonk. Um cadastro bem-sucedido deve retornar HTTP 2xx e JSON com `"ok": true`. Guarde as chaves secretas e a configuração da lista no servidor. Veja a [API de assinantes do ListMonk](https://listmonk.app/docs/apis/subscribers/).

Em cada envio do orçamento, com endpoint HTTPS e chave pública do Turnstile configurados, o formulário tenta registrar nome e e-mail e encaminha o visitante ao WhatsApp. A estrela SVG aparece durante a verificação e a requisição, com limite total de cinco segundos. O WhatsApp abre após sucesso, erro ou timeout. No desktop o destino é o WhatsApp Web e no celular é a conversa do WhatsApp. O visitante pode anexar fotos pela conversa.

Para verificar o cadastro, abra a aba **Rede** das ferramentas do navegador, mantenha o registro durante a navegação e filtre por `contato`. A resposta esperada do `OPTIONS` é 2xx com CORS para a origem da página, seguida do `POST` com HTTP 2xx e `"ok": true`. A origem publicada é `https://andytransportes.github.io`. O widget usa o modo `interaction-only` e só aparece quando a Cloudflare exige interação.

## Layout responsivo

As medidas abaixo são larguras da janela em pixels CSS. O layout foi planejado para janelas de 320 px até 3840 px e acima. Os pontos de quebra são cumulativos e cada um afeta componentes específicos.

| Largura | Mudança de layout |
| --- | --- |
| Até 450 px | Duas colunas de clientes na home. |
| Até 520 px | Galeria em uma coluna, imagens do carrossel ocupando 86% da largura e botão flutuante do WhatsApp só com ícone. |
| Até 540 px | Um card de solução por linha na home. |
| Até 600 px | Formulário de orçamento, rodapé e grades gerais em uma coluna. |
| Até 700 px | Três colunas de clientes e imagem de cabeçalho interno ocupando toda a largura. |
| Até 720 px | História e detalhes de segmentos em uma coluna. Cada imagem do carrossel ocupa 65% da largura acima de 520 px. |
| Até 850 px | Grades compactas e ajustes no menu. |
| Até 900 px | Até duas colunas no bloco de soluções da home. |
| Até 1023 px | A seleção de fotos da home passa de grade para carrossel. |
| Até 1024 px | Menu recolhido. Acima desse limite, navegação horizontal. |
| Até 1050 px | Até quatro colunas de clientes na home. |
| Até 1199 px | Até três colunas no bloco de soluções da home. |
| A partir de 1600 px | A área de conteúdo pode chegar a 1680 px. |
| A partir de 1920 px | A área de conteúdo pode chegar a 1800 px, com tipografia maior. |
| A partir de 2560 px | A área de conteúdo pode chegar a 2400 px, com navegação e títulos maiores. |
| A partir de 3500 px | A área de conteúdo pode chegar a 3200 px, com escala maior para TVs e monitores amplos. |

O CSS amplia os alvos de toque em dispositivos com ponteiro impreciso e respeita a preferência por movimento reduzido, inclusive na estrela do orçamento. Os DDI do formulário seguem os códigos geográficos do plano E.164, com nomes em português e bandeiras que dependem do suporte a emoji do dispositivo.

## Galeria automática do Instagram

1. Crie o perfil público da Andy, converta-o em conta profissional e cadastre a URL do perfil no campo `instagram` de `assets/config.js`. Esse campo ativa o link público.
2. No [Meta for Developers](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/), configure um app com **Instagram API with Instagram Login**, autorize a conta da empresa com a permissão `instagram_business_basic` e obtenha um token de longa duração para essa conta.
3. No repositório GitHub, abra **Settings → Secrets and variables → Actions → New repository secret**. Salve o token com o nome `INSTAGRAM_ACCESS_TOKEN`. O token fica no GitHub Actions.
4. Em **Settings → Pages → Build and deployment → Source**, selecione **GitHub Actions**. Na aba **Actions**, execute **Publicar site e atualizar Instagram → Run workflow** para testar a primeira sincronização. A automação também é acionada em pushes para `main` e tem uma execução programada a cada hora.

O workflow gera `data/instagram-gallery.json` no artefato publicado com até 20 publicações recentes, incluindo capas de vídeos quando disponíveis. A galeria usa a lista editorial enquanto o feed estiver vazio. Se a API retornar erro, a execução falha e a versão publicada anterior continua no ar. Renove o token antes da expiração e atualize o secret no GitHub. Na prévia Python local, o arquivo de feed vem vazio e a grade usa as imagens editoriais.

## Antes de publicar
- Configure os canais de orçamento e valide o webhook do ListMonk.
- Valide as ofertas, os textos técnicos e os arquivos de marca dos clientes.
- Substitua as ilustrações de operações pelas fotos que a empresa escolher para a home e a galeria.
- A imagem hero é ilustrativa gerada por IA, não registro de operação.
- Confirme as capacidades da frota antes de acrescentar especificações técnicas.
- Configure domínio, URLs canônicas, sitemap, OG image e GA4 após definir endereço final.
- Revise política de privacidade e licença da fonte original.
- PWA com cache básico de home; teste instalação em dispositivos reais.

## Publicação
Envie os arquivos à raiz do repositório e selecione **GitHub Actions** como origem do Pages para usar a atualização automática descrita acima.

## v2
CSS responsivo para 320–3840+ CSS px, navegação por teclado, breadcrumbs visíveis e JSON-LD estático em todas as páginas index.html. IDs e URLs relativos resolvem no domínio de publicação; após definir o domínio, configure URLs absolutas, canonical e sitemap. CNPJ informado pelo proprietário, não verificado. Endereço, telefone, área geográfica e razão social não informados: não inventar; adicionar PostalAddress, ContactPoint e areaServed após confirmação. Clientes representados por ItemList contextual, não por relações Schema.org inexistentes. Article somente na história. Validar no Schema Markup Validator após publicação; não há garantia de rich results. Testar TVs reais e controle remoto.


## Dados estruturados

O catálogo em `servicos/index.html` usa `OfferCatalog` para o conjunto e suas categorias. Cada card representa uma `Offer` cujo `itemOffered` é um `Service`. As páginas individuais identificam a Andy como prestadora e usam o mesmo identificador de serviço do catálogo. Ao editar um serviço, atualize o HTML visível, a microdata e o JSON-LD correspondentes. Valide o vocabulário no [Schema Markup Validator](https://validator.schema.org/) e os recursos da Busca no [Teste de pesquisa aprimorada](https://search.google.com/test/rich-results).
