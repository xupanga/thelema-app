# Questionários das lojas (respostas prontas)

Base: o código do site em 11/12/2026 (`assets/*.js`, `servidor/`, `cloudflare/functions/`). Cada resposta diz de onde vem. Se o app mudar o que coleta, as respostas mudam junto.

## O que sai do aparelho (resumo do código)

| Recurso | O que acontece | Sai do aparelho? |
|---|---|---|
| Localização (GPS) | Calcula horários do Resh, hora planetária e direções (`resh-alarme.js`, `agora.js`). | Não. |
| Bússola / sensores de movimento | Mostra para onde virar nos rituais (`ritual-guia.js`). | Não. |
| Diário, tiragens, anotações, preferências | Guardados no armazenamento local do aparelho (`localStorage`). | Não. Só se a pessoa exportar o arquivo. |
| Foto da tiragem no Oráculo | A pessoa tira ou escolhe uma foto e marca as cartas à mão. Fica no aparelho. | Não. |
| Botão "Reconhecer online" do Oráculo (`oraculo.js` → `/api/oraculo/reconhecer`) | Manda a foto ao nosso servidor, que usa um serviço externo de reconhecimento de imagem para dizer quais cartas aparecem. A foto não é gravada. **Hoje este serviço não está publicado** (não há `cloudflare/functions/api/oraculo`), então o botão fica escondido. | Só se o serviço for ligado. |
| Formulário "Envie seu artigo" (`artigos.js` → `/api/artigos/enviar`) | Envia nome, e-mail, perfil (opcional), título, resumo, texto e fontes ao nosso servidor, para moderação. O servidor usa o IP só em memória para limitar envios por hora. | Sim, quando a pessoa envia. |
| Atualização do conteúdo | O app baixa textos novos do site. O servidor recebe o pedido comum (IP, data, endereço do arquivo), como qualquer site. | Pedido comum, sem dados pessoais. |
| Mapa das ordens (`mapa.js`) | Carrega o mapa do OpenStreetMap (tile.openstreetmap.org). | Pedido comum ao OpenStreetMap, se a página estiver no app. |
| Anúncios, análise de uso, rastreamento, login | Não existem no código. | — |

**Pendências que mudam as respostas abaixo:**

1. **O formulário de artigo está no app?** Se estiver, use a variante B da Segurança de dados e da Privacidade do app. Se não, use a A.
2. **O "Reconhecer online" vai ser ligado no app?** Se sim, a foto passa a ser "dado enviado" (fotos, uso: funcionalidade do app, não guardado). Recomendo deixar desligado no app.

---

## Google Play — Segurança dos dados (Data safety)

### Variante A — sem o formulário de artigo

- **O app coleta ou compartilha algum dos tipos de dados do usuário exigidos?** Não.
- Com isso a ficha mostra "Nenhum dado coletado" e "Nenhum dado compartilhado com terceiros".
- Observação: o Google considera que dados processados só no aparelho (localização, sensores) **não** são "coletados". Pedidos de rede comuns para baixar conteúdo também não contam.

### Variante B — com o formulário de artigo

- **Coleta dados?** Sim. **Compartilha?** Não.
- **Os dados são criptografados em trânsito?** Sim (HTTPS).
- **O usuário pode pedir a exclusão dos dados?** Sim, pelo e-mail contato@thelema.wiki.
- Tipos de dados:

| Tipo | Coletado | Opcional? | Finalidade | Processado de forma temporária? |
|---|---|---|---|---|
| Informações pessoais → Nome | Sim | Sim (só quem envia um artigo) | Funcionalidade do app | Não |
| Informações pessoais → Endereço de e-mail | Sim | Sim | Funcionalidade do app; comunicação com o autor | Não |
| Mensagens/conteúdo do usuário → Outro conteúdo gerado pelo usuário (o texto do artigo) | Sim | Sim | Funcionalidade do app | Não |

- Localização, fotos, identificadores do aparelho, histórico de uso: **não coletados**.

### Outras perguntas do Play Console

- **Anúncios:** o app não tem anúncios.
- **Acesso ao app:** todo o app funciona sem login. Não há credenciais para fornecer.
- **Público-alvo:** 18 anos ou mais (ou 13+; ver classificação). Não é voltado para crianças.
- **App de notícias:** não.
- **Apps de saúde / financeiros / governo:** não.
- **Permissões declaradas:** localização aproximada e precisa (só em uso), notificações e alarmes exatos (alarme do Resh), câmera (opcional, foto da tiragem). Se o Play pedir justificativa para `SCHEDULE_EXACT_ALARM`/`USE_EXACT_ALARM`: "O Liber Resh é uma prática feita na hora exata do nascer do Sol, meio-dia, pôr do Sol e meia-noite; o alarme avisa nesses horários."

---

## Apple — Privacidade do app (App Privacy)

### Variante A — sem o formulário de artigo

- **Você ou seus parceiros coletam dados deste app?** Não.
- A ficha mostra "Dados não coletados".

### Variante B — com o formulário de artigo

- **Coleta dados?** Sim.
- Tipos marcados:
  - **Informações de contato → Nome** — Funcionalidade do app. Vinculado à identidade: sim. Usado para rastreamento: não.
  - **Informações de contato → Endereço de e-mail** — Funcionalidade do app. Vinculado: sim. Rastreamento: não.
  - **Conteúdo do usuário → Outro conteúdo do usuário** (o texto do artigo) — Funcionalidade do app. Vinculado: sim. Rastreamento: não.
- **Rastreamento (ATT):** o app não rastreia. Não precisa do pedido de rastreamento.

### Textos de permissão do iOS (Info.plist)

| Chave | Português | English |
|---|---|---|
| `NSLocationWhenInUseUsageDescription` | Sua localização é usada só no aparelho para calcular os horários do Sol e a direção dos rituais. Ela não é enviada a ninguém. | Your location is used only on your device to work out the Sun times and ritual directions. It is not sent anywhere. |
| `NSMotionUsageDescription` | A bússola mostra para onde virar durante os rituais. Os dados ficam no aparelho. | The compass shows which way to turn during the rituals. The data stays on your device. |
| `NSCameraUsageDescription` | Para fotografar a sua tiragem de tarô e marcar as cartas. A foto fica no aparelho. | To photograph your tarot spread and mark the cards. The photo stays on your device. |
| `NSPhotoLibraryUsageDescription` | Para escolher a foto de uma tiragem de tarô. A foto fica no aparelho. | To choose a photo of a tarot spread. The photo stays on your device. |
| `NSPhotoLibraryAddUsageDescription` | Para salvar a imagem da tiragem ou do sigilo nas suas fotos. | To save the spread or sigil image to your photos. |

Notificações locais (alarme do Resh) não precisam de chave no Info.plist; o pedido de permissão aparece quando a pessoa liga o alarme.

### Direitos de conteúdo de terceiros (App Store Connect → Informações do app)

- **O app contém, exibe ou acessa conteúdo de terceiros?** Sim.
- **Você tem os direitos necessários?** Sim: as imagens do Tarô de Thoth foram autorizadas pela O.T.O.; os textos de Crowley usados são de domínio público no Brasil e no Reino Unido (morte do autor em 1947); as fotos da Árvore da Vida vêm do Wikimedia Commons com licença livre.
- Ter a autorização da O.T.O. à mão caso a revisão peça (não vai no texto público da loja).

---

## Classificação etária

O que pesa na classificação, conferido no conteúdo:

- **Nudez artística, não sexual:** várias cartas do Tarô de Thoth mostram figuras nuas (ex.: Luxúria, A Estrela, O Universo).
- **Temas maduros / referências a drogas e álcool:** o Livro da Lei e outros textos falam de vinho, "drogas estranhas", sacrifício e guerra, como texto religioso e literário.
- **Temas religiosos/ocultos:** sim (não é um item da Apple, mas a revisão vê).
- Sem violência gráfica, sem linguagem chula, sem jogos de azar, sem compras, sem bate-papo entre usuários.
- **Conteúdo gerado pelo usuário:** só se o formulário de artigo estiver no app; ele é moderado antes de qualquer publicação e não aparece para outros usuários dentro do app.

### Google Play — questionário IARC

- **Categoria do app:** Referência, notícias ou educação (não é jogo).
- **Violência:** Não.
- **Medo / horror:** Não.
- **Sexualidade:** "O app contém nudez?" → **Sim, nudez não sexual / artística** (cartas do tarô). Conteúdo sexual explícito: Não.
- **Linguagem:** palavrões ou linguagem chula: Não.
- **Substâncias controladas:** "Referências a drogas, álcool ou tabaco?" → **Sim, referências** (em textos religiosos e literários; sem uso mostrado ou incentivado).
- **Jogos de azar e simulados:** Não. (Tirar cartas é leitura de tarô, sem aposta nem prêmio.)
- **Interação entre usuários / compartilhamento de conteúdo:** Não. (O envio de artigo vai só para a moderação, não para outros usuários.)
- **Compartilha a localização do usuário com outros usuários:** Não.
- **Compras digitais:** Não.
- **Resultado esperado:** PEGI 12, ESRB Teen, ClassInd 12 (pode variar).

### Apple — classificação etária

| Item | Resposta |
|---|---|
| Violência caricatural ou de fantasia | Nenhuma |
| Violência realista | Nenhuma |
| Violência realista prolongada, gráfica ou sádica | Nenhuma |
| Palavrões ou humor grosseiro | Nenhum |
| Conteúdo sexual ou nudez | **Infrequente/leve** (nudez artística em cartas de tarô) |
| Conteúdo sexual explícito e nudez | Nenhum |
| Temas de terror/medo | Nenhum |
| Uso de álcool, tabaco ou drogas, ou referências | **Infrequente/leve** (referências em textos religiosos) |
| Temas maduros ou sugestivos | **Infrequente/leve** |
| Informações médicas ou de tratamento | Nenhuma |
| Jogos de azar simulados | Nenhum |
| Concursos | Nenhum |
| Acesso irrestrito à web | Não (o app mostra o próprio conteúdo; confirmar com a sessão do app como abre links externos) |
| Conteúdo gerado pelo usuário / mensagens / chat | Não |
| Controles parentais, verificação de idade | Não |

- **Resultado esperado:** 13+ (na escala atual da Apple: 4+, 9+, 13+, 16+, 18+).
- Se a Apple considerar a nudez mais que "leve", o resultado sobe para 16+. As capturas de tela da loja não mostram nudez (a tiragem da captura 2 tem Os Amantes, 10 de Discos e 10 de Copas).

---

# Store questionnaires (English summary)

- **No account, no ads, no analytics, no tracking.** Location and motion/compass are processed only on the device. Diary, readings and notes are stored only on the device.
- **Google Play Data safety:** variant A (no article form in the app) = "No data collected, no data shared". Variant B (article form in the app) = collects Name, Email address and Other user-generated content; optional; purpose App functionality; not shared; encrypted in transit; deletion on request to contato@thelema.wiki.
- **Apple App Privacy:** variant A = "Data Not Collected". Variant B = Contact Info (Name, Email) and User Content (Other), App Functionality, linked to identity, not used for tracking. No ATT prompt.
- **Oracle "recognise online" button:** sends the photo to our server and an external image recognition service, not stored. The service is not deployed today, so the button stays hidden. If it is switched on in the app, declare Photos (App functionality, not stored).
- **Age rating:** mild artistic nudity (Thoth cards) and references to drugs/alcohol and mature themes (Liber AL). Expected: Apple 13+, IARC PEGI 12 / ESRB Teen / ClassInd 12.
- **Third-party content rights (Apple):** yes, the developer holds the rights (O.T.O. authorization for the Thoth images; public-domain Crowley texts; free-licence Wikimedia Commons photos). Keep the O.T.O. permission ready in case review asks.
