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
- `data/home-gallery.json` e `data/gallery.json` fornecem fotos de reserva para a home e a galeria. Use `src` para a imagem e `alt` para sua descrição alternativa. A home mostra uma grade em telas amplas e um carrossel em telas menores. Os cards de foto são exibidos sem títulos visíveis.
- O feed conectado usa `type` para separar `photo` e `video`, `instagramUrl` para o link público, `src` para a foto ou a miniatura e `videoUrl` para reprodução na galeria. Quando a API fornece apenas o link público, a galeria tenta incorporar a publicação e oferece um link para abri-la no Instagram.

## Imagens da linha do tempo

A página `sobre/index.html` usa três ilustrações geradas em `assets/imagens/historia/`. Elas representam o Ford F-4000 da fase inicial, o Ford F-12000 durante a trajetória da Mugra e o Mercedes-Benz Accelo na fase Andy. Em telas amplas, as figuras alternam entre direita, esquerda e direita. No celular, cada figura aparece abaixo do texto. Para trocar uma ilustração por uma foto do acervo, atualize a imagem, as dimensões e o texto alternativo da figura correspondente.

## Configuração dos canais de orçamento

Edite `assets/config.js` na raiz do projeto.

| Campo | Valor |
| --- | --- |
| `whatsapp` | Número da empresa com DDI e DDD, apenas dígitos, por exemplo `5511999999999`. |
| `instagram` | URL pública do perfil, por exemplo `https://www.instagram.com/nomedoperfil/`. Para a atualização automática da galeria, siga a seção abaixo. |
| `facebook` | URL pública completa da página da Andy no Facebook. O item aparece no rodapé após preencher esse campo. |
| `googleAnalyticsId` | ID de medição do GA4 (`G-…`). Com GTM configurado, publique a tag GA4 pelo contêiner. |
| `googleTagManagerId` | ID do contêiner do GTM (`GTM-…`). O site só o carrega depois de um aceite de análise. |
| `clarityProjectId` | ID do projeto do Microsoft Clarity. Configure o modo de consentimento no projeto e uma única instalação da tag. |
| `listmonkWebhook` | Array de URLs HTTPS de cadastro, em ordem de preferência. O primeiro endereço é `https://brasuela.spousalspy.store/contato`. |
| `turnstileSiteKey` | Chave pública do widget Cloudflare Turnstile. Autorize o hostname do site na configuração do widget. |

O formulário envia ao webhook um `POST` com `Content-Type: application/json` e corpo `{"form":"contato-whatsapp-andy","name":"Nome","email":"nome@exemplo.com","turnstileToken":"TOKEN_TEMPORARIO"}`. Se o webhook estiver em outro domínio, configure o CORS para permitir a origem do site, os métodos `OPTIONS` e `POST` e o cabeçalho `Content-Type`. Para testar na prévia, inclua também `http://127.0.0.1:8716` nas origens permitidas.

A ação do widget é `contato-whatsapp-andy`. O webhook deve validar o token e a ação com o Turnstile, escolher a lista pelo campo `form` e autenticar-se com o ListMonk. Um cadastro bem-sucedido deve retornar HTTP 2xx e JSON com `"ok": true`. Guarde as chaves secretas e a configuração da lista no servidor. Veja a [API de assinantes do ListMonk](https://listmonk.app/docs/apis/subscribers/).

Em cada envio, o formulário começa pela primeira URL de `listmonkWebhook`. Em caso de falha de rede, CORS, timeout, HTTP 408, 424, 5xx ou resposta de sucesso fora do formato esperado, tenta a próxima URL com um novo token do Turnstile. Uma resposta válida encerra a tentativa. Uma rejeição explícita do cadastro, como HTTP 403 ou 409, também encerra a tentativa. Cada URL precisa autorizar a origem do site, validar o mesmo widget e encaminhar o formulário à mesma lista. O cadastro deve aceitar reenvios sem duplicar assinantes, pois uma requisição pode ser concluída no servidor mesmo que a resposta se perca.

A estrela SVG aparece durante a tentativa, com até 30 segundos para cada verificação do Turnstile e até dez segundos para cada POST. O WhatsApp abre após a conclusão das tentativas. No desktop o destino é o WhatsApp Web e no celular é a conversa do WhatsApp. O visitante pode anexar fotos pela conversa.

Para verificar o cadastro, abra a aba **Rede** das ferramentas do navegador, mantenha o registro durante a navegação e filtre por `contato`. A resposta esperada do `OPTIONS` é 2xx com CORS para a origem da página, seguida do `POST` com HTTP 2xx e `"ok": true`. A origem publicada é `https://andytransportes.github.io`. Na prévia em `http://127.0.0.1:8716`, o CORS usa a origem completa, com protocolo e porta. O widget e a lista de hostnames retornados pelo Turnstile que o backend aceita devem permitir `127.0.0.1` sem porta. Use uma configuração de desenvolvimento separada quando possível. O widget usa o modo `interaction-only` e só aparece quando a Cloudflare exige interação.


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

## Consentimento de medição

O site usa o Google Consent Mode v2 no modo básico. Analytics e Clarity só carregam após o aceite de análise, e os sinais de publicidade permanecem negados. Sem IDs de medição configurados, o painel e o botão de preferências ficam ocultos. A preferência de análise é compartilhada pelas páginas do mesmo domínio e pode ser alterada no rodapé. Ao revogar depois de carregar as tags, a página é recarregada para desligar os scripts.

Se usar GTM, publique apenas as tags de análise previstas nesta etapa. Configure o GA4 no GTM quando usar os dois IDs. Instale o Clarity pelo site ou pelo GTM, conforme a configuração escolhida. Para usar a integração nativa com a API de consentimento do Clarity, preencha `clarityProjectId` e mantenha essa tag fora do contêiner.

O orçamento e sua verificação de segurança pelo Turnstile seguem o fluxo próprio, independentemente das preferências de análise. A publicidade tem consentimento separado. O site limita a tag ao orçamento e às páginas individuais de serviço. O catálogo de serviços e as páginas de segmento ficam fora desse escopo.

### Ativar GA4 e Microsoft Clarity

- No [Google Analytics](https://support.google.com/analytics/answer/12270356), obtenha o ID de medição `G-…` em **Administrador → Fluxos de dados → Web** e preencha `googleAnalyticsId`.
- No [Microsoft Clarity](https://learn.microsoft.com/en-us/clarity/setup-and-installation/getting-started), crie um projeto para o site, obtenha seu ID em **Settings → Setup** e preencha `clarityProjectId`.
- Com a instalação direta, deixe `googleTagManagerId` vazio. Se passar a usar GTM, configure o GA4 no contêiner para evitar duplicação.
- Após publicar, confira a página sem aceite, com aceite e após revogação no navegador. Valide o tráfego consentido no GA4 e no Clarity.

### Bloco responsivo do AdSense

Crie um bloco **Display → Responsivo** no AdSense e preencha `adSenseSlot` com o valor de `data-ad-slot`. O ID de editor fica em `adSenseClient`. O site usa o mesmo bloco manual abaixo de **Outros canais** no orçamento e como primeira seção do conteúdo complementar nas páginas individuais de serviço, depois do aceite separado para publicidade. O código solicita anúncios não personalizados e deixa o redimensionamento e as mudanças de orientação a cargo do AdSense. Mantenha os anúncios automáticos desativados se quiser controlar os locais pelo código do site.

- `adSenseExcludedCities` contém nomes de cidades, como `["São Paulo", "São Bernardo do Campo"]`. A comparação ignora acentos, caixa e espaços excedentes.
- `adSenseLocationEndpoints` contém URLs HTTPS de APIs públicas de cidade por IP, em ordem de preferência. Elas precisam aceitar CORS e devolver JSON com `city` ou `cityName`. Cada tentativa tem até dois segundos. As consultas ocorrem após o aceite de publicidade e somente se houver uma exclusão cadastrada. A cidade não fica armazenada no navegador. Se nenhuma URL retornar uma cidade, o bloco é omitido.
- O primeiro provedor é [GeoJS](https://www.geojs.io/docs/v1/endpoints/geo/). A reserva é [Free IP API](https://freeipapi.com/docs/api-reference/api-introduction). Cada provedor recebe o IP da conexão quando consultado. A localização por IP é aproximada.

## Galeria automática do Instagram

1. Use o perfil profissional público informado em `assets/config.js`. Esse campo ativa o link público e permite conferir se o token pertence à conta certa.
2. No [Meta for Developers](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started), abra **Gerencie mensagens e conteúdo no Instagram → Configuração da API com login unificado → Gerar token de acesso**. Adicione a conta profissional da Andy, aceite o convite de testador no Instagram e gere o token. A permissão de leitura é `instagram_basic`.
3. No repositório GitHub, abra **Settings → Secrets and variables → Actions → New repository secret**. Salve o token com o nome `INSTAGRAM_ACCESS_TOKEN`. O token fica no GitHub Actions. O workflow identifica o perfil entre as contas autorizadas. Se precisar fixar o ID numérico, use a variável de repositório `INSTAGRAM_ACCOUNT_ID` na aba **Variables**.
4. Em **Settings → Pages → Build and deployment → Source**, selecione **GitHub Actions**. Na aba **Actions**, execute **Publicar site e atualizar Instagram → Run workflow** para testar a primeira sincronização. A automação também é acionada em pushes para `main` e tem uma execução programada a cada hora.

O workflow gera `data/instagram-gallery.json` com até 20 fotos e 20 vídeos entre as publicações consultadas. As fotos alimentam a home e a seção Fotos. Os Reels e outros vídeos vão para a seção Vídeos da galeria. A home e a galeria exibem fotos editoriais enquanto o feed de fotos estiver vazio. Se a API retornar erro, a execução falha e a versão publicada anterior continua no ar. Renove o token antes da expiração e atualize o secret no GitHub. Na prévia Python local, o arquivo de feed vem vazio e a grade usa as imagens editoriais.

## Antes de publicar
- Configure os canais de orçamento e valide o webhook do ListMonk.
- Valide as ofertas, os textos técnicos e os arquivos de marca dos clientes.
- Substitua as ilustrações de operações pelas fotos que a empresa escolher para a home e a galeria.
- A imagem hero é ilustrativa gerada por IA, não registro de operação.
- Confirme as capacidades da frota antes de acrescentar especificações técnicas.
- Revise as URLs canônicas ao mudar o domínio. Configure OG image e GA4 conforme o endereço final.
- Revise política de privacidade e licença da fonte original.
- PWA com cache básico de home; teste instalação em dispositivos reais.

## Publicação
Envie os arquivos à raiz do repositório e selecione **GitHub Actions** como origem do Pages para usar a atualização automática descrita acima.

### Sitemap e mecanismos de busca

O workflow gera `/sitemap.xml` a partir das URLs canônicas das páginas incluídas no artefato. O `robots.txt` anuncia esse endereço aos rastreadores.

- **Google Search Console:** verifique a propriedade de prefixo do URL e envie `sitemap.xml` no relatório **Sitemaps**. [Google Search Central](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- **Bing Webmaster Tools:** importe a propriedade verificada do Search Console ou siga a verificação do Bing e envie o mesmo sitemap. Considere IndexNow para notificações de mudanças no Bing e nos mecanismos participantes. [Verificação do Bing](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b) · [IndexNow](https://www.bing.com/webmasters/help/URL-Submission-62f2860b)
- **Yandex Webmaster e Naver Search Advisor:** adicione o site nas respectivas contas, verifique a propriedade e envie o sitemap. [Yandex](https://www.yandex.com/support/webmaster/en/service/rights.html) · [Naver](https://searchadvisor.naver.com/guide/faq-start-register)

## v2
CSS responsivo para 320–3840+ CSS px, navegação por teclado, breadcrumbs visíveis e JSON-LD estático em todas as páginas index.html. IDs relativos resolvem no domínio de publicação. As URLs canônicas e dos breadcrumbs apontam ao GitHub Pages. CNPJ informado pelo proprietário, não verificado. Endereço, telefone, área geográfica e razão social não informados: não inventar; adicionar PostalAddress, ContactPoint e areaServed após confirmação. Clientes representados por ItemList contextual, não por relações Schema.org inexistentes. Article somente na história. Validar no Schema Markup Validator após publicação; não há garantia de rich results. Testar TVs reais e controle remoto.


## Dados estruturados

O catálogo em `servicos/index.html` usa `OfferCatalog` para o conjunto e suas categorias. Cada card representa uma `Offer` cujo `itemOffered` é um `Service`. As páginas individuais identificam a Andy como prestadora e usam o mesmo identificador de serviço do catálogo. Ao editar um serviço, atualize o HTML visível, a microdata e o JSON-LD correspondentes. Valide o vocabulário no [Schema Markup Validator](https://validator.schema.org/) e os recursos da Busca no [Teste de pesquisa aprimorada](https://search.google.com/test/rich-results).
