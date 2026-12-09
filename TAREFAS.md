# Tarefas de divulgação digital da Andy Transportes

## Facebook

- [ ] Vincular o WhatsApp da Andy Transportes (+55 11 99902-1838) à página do Facebook e confirmar o vínculo com o código de uso único (OTP) enviado durante o processo.
- [ ] Na seção **Sobre** da página do Facebook, adicionar o link público da política de privacidade do site. Usar a URL completa da página `/privacidade/` e testar o acesso.
- [x] Definir o nome de usuário da página Andy Transportes no Facebook e colocar a URL pública no campo `facebook` de `assets/config.js`.

## Site

- [ ] Confirmar o endereço público do site e verificar se a página de privacidade abre por esse endereço.
- [ ] Autorizar `https://andytransportes.github.io` no CORS de `/contato`, publicar a configuração com a chave pública do Turnstile e testar o cadastro no ListMonk e a abertura do WhatsApp de ponta a ponta.
- [ ] Conferir o formulário de orçamento publicado em celular e desktop.
- [x] Implementar Consent Mode v2 no modo básico para medição, com aceite, recusa e alteração da escolha.
- [ ] Configurar os IDs de GA4, GTM e Clarity que serão usados e testar os sinais com as tags reais.
- [x] Gerar o sitemap a partir das URLs canônicas durante a publicação e apontá-lo no `robots.txt`.
- [ ] Publicar e enviar o sitemap no Search Console. Importar a propriedade no Bing Webmaster Tools e verificar o cadastro no Yandex e no Naver, se a empresa quiser acompanhar esses buscadores.
- [x] Configurar a preferência de publicidade e limitar o bloco responsivo do AdSense ao orçamento e às páginas individuais de serviço.

### Hierarquia e semântica HTML

- [x] Revisar todas as páginas e conferir a sequência de títulos `h1` a `h4`. Identificar o título principal, verificar a ordem das subseções e corrigir níveis pulados na mesma hierarquia.
- [x] Revisar `main`, `section`, `article`, `header` e `figure` nas páginas. Usar `section` para seções temáticas e `header` quando houver um cabeçalho de página, artigo ou seção. Usar `article` para conteúdo que possa ser entendido de forma independente e `figure` para mídia que forme uma unidade com seu contexto. Manter `div` para agrupamentos de layout.
- [x] Nas páginas de Serviços e Segmentos, agrupar as listas de serviços por tópico em `section` com título. Revisar cada card e usar `article` quando ele apresentar um resumo independente do serviço. Nas páginas individuais, conferir o cabeçalho que agrupa o título e a introdução do conteúdo principal.
- [x] Na página **Segmentos**, adicionar `title="Segmentos de transporte"` ao `h2` **Explore os segmentos**, mantendo o texto visível.

### Home, Galeria e Instagram

- [x] Na home, preparar **Operações em destaque** para exibir fotos do Instagram quando o feed estiver conectado. Manter as imagens de exemplo como reserva. Retirar os títulos visíveis abaixo das imagens e preservar a descrição alternativa quando a imagem transmitir informação.
- [x] Na página **Galeria**, usar **Galeria de fotos e vídeos** como título da página e manter **Galeria** no menu. Trocar o `h2` repetido por **Fotos** e retirar os títulos visíveis abaixo das imagens.
- [x] Na mesma página, criar a seção **Vídeos** abaixo de **Fotos** e encaminhar os Reels do Instagram para ela. Separar fotos e vídeos pela informação do feed e conferir a experiência enquanto a integração estiver indisponível ou ainda não houver Reels.

### Dados estruturados e resultados do Google

A inspeção inicial encontrou `ContactPage` no orçamento, `Organization` e `WebSite` no site, `BreadcrumbList` nas páginas internas, além de `Service`, `OfferCatalog`, `Article`, `ImageGallery` e `FAQPage`.

- [x] Revisar o `ContactPage` e a identificação da Andy no orçamento. O formulário pode ser descrito semanticamente. O Google não documenta um resultado avançado que incorpore um formulário de orçamento na busca orgânica. [Formatos aceitos pelo Google](https://developers.google.com/search/docs/appearance/structured-data/search-gallery)
- [x] Revisar `Organization` com URL oficial, logomarca, contato público e `sameAs` do Instagram. [Organization](https://developers.google.com/search/docs/appearance/structured-data/organization)
- [ ] Avaliar `LocalBusiness` quando houver dados públicos e verificáveis da operação local. [LocalBusiness](https://developers.google.com/search/docs/appearance/structured-data/local-business)
- [x] Revisar `WebSite` na home para o nome do site e validar o `BreadcrumbList` existente nas páginas internas. Conferir o alinhamento com as URLs canônicas e com a navegação visível. [Nome do site](https://developers.google.com/search/docs/appearance/site-names) · [BreadcrumbList](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb)
- [ ] Quando houver Reels públicos, avaliar páginas dedicadas para os vídeos que a Andy queira destacar na busca. Considerar `VideoObject` quando o vídeo for o conteúdo principal da página, com título descritivo, miniatura acessível, data e URL adequada. Os metadados do vídeo podem existir mesmo quando os cards da galeria aparecem sem título. [Boas práticas de SEO para vídeo](https://developers.google.com/search/docs/appearance/video) · [VideoObject](https://developers.google.com/search/docs/appearance/structured-data/video)
- [ ] Avaliar metadados de autoria, crédito e licença para fotos próprias quando essas informações estiverem confirmadas e forem relevantes para o Google Imagens. [Metadados de imagens](https://developers.google.com/search/docs/appearance/structured-data/image-license-metadata)
- [ ] Conferir a correspondência entre conteúdo visível, microdata e JSON-LD. `Service`, `OfferCatalog` e `ImageGallery` ajudam a descrever o site. A galeria oficial de resultados do Google não lista formatos próprios para esses tipos. O Google também retirou o resultado avançado de FAQ. [Formatos aceitos pelo Google](https://developers.google.com/search/docs/appearance/structured-data/search-gallery) · [Atualizações da Busca](https://developers.google.com/search/updates)
- [ ] Validar as páginas representativas no [Schema Markup Validator](https://validator.schema.org/) e os recursos compatíveis no [Teste de pesquisa aprimorada](https://search.google.com/test/rich-results). Confirmar rastreamento e indexação das URLs no Search Console após publicação. A validação verifica a elegibilidade. A exibição no Google depende da busca e da página.

## Instagram

- [x] Cadastrar no site o endereço do perfil oficial da Andy Transportes.
- [ ] Criar o secret `INSTAGRAM_ACCESS_TOKEN` no GitHub Actions com o token do Login Unificado da conta profissional da Andy e validar a primeira sincronização real da home e da galeria.
