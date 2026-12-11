/* Organizações thelêmicas no mundo — pesquisa de 02/11/2026.
   Status: "Conferido" = página aberta nesta pesquisa (02/11/2026);
           "Citado" = vem de outra fonte, a página da própria organização não foi aberta;
           "Não confirmado" = não foi possível confirmar (site fora do ar, bloqueado ou sem fonte).
   "(parte interessada)" na fonte = a organização falando de si mesma.
   Só contatos públicos de organizações. O corpo local "Opus Solis" foi excluído a pedido do usuário.
   Os corpos locais brasileiros da O.T.O. já estão em linhagens.js (OTO_CONTATOS) e não se repetem aqui. */

const ORGANIZACOES = [
  /* ===== A∴A∴ — linhagens e organizações ligadas ===== */
  {
    nome: "A∴A∴ — linhagem Jane Wolfe (Soror Estai) / Phyllis Seckler (Soror Meral)",
    tipo: "A∴A∴",
    origem: "Jane Wolfe foi admitida como Probationer por Crowley em 11/06/1921 (Cefalù); admitiu Phyllis Seckler em 03/06/1940. Seckler designou James A. Eshelman como sucessor nessa linhagem e como chanceler do College of Thelema.",
    estado: "Ativa. Admissão como Probationer por carta ao 'Cancellarius, A∴A∴'. O site diz que não arbitra as reivindicações de outras linhagens.",
    contato: "admissions@collegeofthelema.org (Cancellarius, A∴A∴)",
    site: "https://thelema.org/aa",
    fonte: "https://thelema.org/aa (parte interessada); https://en.wikipedia.org/wiki/A∴A∴ (seção After Crowley)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "College of Thelema",
    tipo: "ordem",
    origem: "Fundado por Phyllis Seckler em 1973, 'Founded in Service to the A∴A∴'. A revista In the Continuum serviu de órgão do College e da linhagem Jane Wolfe.",
    estado: "Ativo; site conjunto com o Temple of Thelema.",
    contato: "secretary@collegeofthelema.org · admissions@collegeofthelema.org",
    site: "https://thelema.org/college",
    fonte: "https://thelema.org/aa e https://thelema.org/college (parte interessada); https://en.wikipedia.org/wiki/A∴A∴",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "Temple of Thelema",
    tipo: "ordem",
    origem: "Fundado em 1987 por Phyllis Seckler, James A. Eshelman e Anna-Kria King (Wikipédia). Usa as cerimônias da Golden Dawn adaptadas a símbolos thelêmicos.",
    estado: "Ativo; ordem iniciática com templos locais (e-mails de templos estão na página).",
    contato: "secretary@collegeofthelema.org · admissions@collegeofthelema.org",
    site: "https://thelema.org/temple",
    fonte: "https://thelema.org/temple (parte interessada); https://en.wikipedia.org/wiki/A∴A∴",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "A∴A∴ — ramo David Shoemaker (onestarinsight.org)",
    tipo: "A∴A∴",
    origem: "Ramo da linha Seckler. Carta de Seckler datada de 13/10/2000 afirma a autoridade de David Shoemaker para 'admit, supervise and train' iniciados da A∴A∴ (texto publicado pelo TOTSS). A Wikipédia também registra essa afirmação.",
    estado: "Ativa. Diz ter supervisores em vários países; exige 21 anos ou mais. Declara não ter ligação com outros grupos que dizem representar a A∴A∴.",
    contato: "admissions@onestarinsight.org",
    site: "https://onestarinsight.org/",
    fonte: "https://onestarinsight.org/ (parte interessada); https://www.totss.org/warrant/ (parte interessada); https://en.wikipedia.org/wiki/A∴A∴",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "Temple of the Silver Star (TOTSS)",
    tipo: "ordem",
    origem: "Organização religiosa e educacional sem fins lucrativos, 'founded in service to the A∴A∴' por mandado de Phyllis Seckler a David Shoemaker (carta de 13/10/2000). Diz ser a custódia legal do espólio literário de Seckler.",
    estado: "Ativo; sede administrativa na Califórnia, grupos na América do Norte e em outros países. Declara não ter afiliação com o College of Thelema e ser separado da A∴A∴.",
    contato: "info@totss.org · grupo no Brasil: brazil@totss.org",
    site: "https://www.totss.org/",
    fonte: "https://www.totss.org/ e https://www.totss.org/warrant/ (parte interessada)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "A∴A∴ — 'Outer College' (outercol.org), aliada da O.T.O.",
    tipo: "A∴A∴",
    origem: "Diz ser a Ordem 'una, sem quebra na cadeia de sucessão'. A Grande Loja da O.T.O. nos EUA a apresenta como a A∴A∴ com quem trabalha 'em aliança' e com quem publica The Equinox. A ligação pública desta A∴A∴ com a linha Motta/J. Daniel Gunther é comum em comentários, mas NÃO foi confirmada nas fontes abertas.",
    estado: "Ativa; sem cobrança, sem lojas nem grupos; trabalho individual professor-aluno.",
    contato: "Chancellor, BM ANKH, London WC1N 3XX, Inglaterra · secretary@outercol.org",
    site: "https://www.outercol.org/",
    fonte: "https://www.outercol.org/htmldoc/contact.html (parte interessada); https://oto-usa.org/thelema/aa/ (O.T.O., organização aliada)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "Linhagem Marcelo Ramos Motta → J. Daniel Gunther",
    tipo: "A∴A∴",
    origem: "A Wikipédia diz que 'várias linhagens' passam por alunos de Motta, como a de J. Daniel Gunther (citando Gunther 2009, p. 15).",
    estado: "Contato próprio desta linhagem: não confirmado (ver item outercol.org; a ligação não foi confirmada).",
    contato: "Não confirmado",
    site: "",
    fonte: "https://en.wikipedia.org/wiki/A∴A∴",
    conferido: "02/11/2026",
    status: "Citado"
  },
  {
    nome: "Linhagem Israel Regardie → Gerald Suster",
    tipo: "A∴A∴",
    origem: "Citada pela Wikipédia (Regardie 1998, pp. xv–xvii).",
    estado: "Nenhuma organização ou contato atual encontrado.",
    contato: "Não confirmado",
    site: "",
    fonte: "https://en.wikipedia.org/wiki/A∴A∴",
    conferido: "02/11/2026",
    status: "Não confirmado"
  },
  {
    nome: "Linhagens via Grady McMurtry e Charles Stansfeld Jones",
    tipo: "A∴A∴",
    origem: "A Wikipédia diz apenas que 'outras linhagens' passam por McMurtry e Stansfeld Jones, sem fonte específica.",
    estado: "Nenhuma organização ou contato atual encontrado.",
    contato: "Não confirmado",
    site: "",
    fonte: "https://en.wikipedia.org/wiki/A∴A∴",
    conferido: "02/11/2026",
    status: "Não confirmado"
  },

  /* ===== O.T.O. oficial ("Califado") ===== */
  {
    nome: "Ordo Templi Orientis — Sede Internacional (IHQ; a chamada 'O.T.O. do Califado')",
    tipo: "O.T.O.",
    origem: "Kellner e Reuss (início do séc. XX); Crowley chefe a partir de 1925; Germer (†1962); McMurtry reativa a Ordem em 1969 e a incorpora na Califórnia em 26/03/1979; William Breeze (Hymenaeus Beta) eleito Califa em 1985 e eleito 'de jure' O.H.O. pelos cinco Grão-Mestres Nacionais em 2014. A Wikipédia diz que tribunais reconheceram esta organização como continuação legal e dona das marcas e direitos autorais.",
    estado: "Ativa. Frater Superior: Hymenaeus Beta. A IHQ lista 5 Grandes Lojas (Austrália, Croácia, Itália, Reino Unido, EUA) e 26 seções nacionais.",
    contato: "Secretário-Geral: sg@oto.org · PO Box 2180, 40313 Gotemburgo, Suécia",
    site: "https://www.oto.org/",
    fonte: "https://www.oto.org/ (parte interessada); https://en.wikipedia.org/wiki/Ordo_Templi_Orientis",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "Ecclesia Gnostica Catholica (E.G.C.) — Igreja Gnóstica Católica",
    tipo: "O.T.O.",
    origem: "Fundada em 1907 por Jean Bricaud, Gérard Encausse (Papus) e Louis-Sophrone Fugairon; Reuss a incorporou à O.T.O. Rito central: a Missa Gnóstica (Liber XV, 1913).",
    estado: "Ativa como braço eclesiástico da O.T.O.; a Missa é celebrada por muitos corpos locais e, na maioria, aberta ao público.",
    contato: "Pelos corpos locais da O.T.O.",
    site: "https://oto-usa.org/oto/egc/",
    fonte: "https://oto-usa.org/oto/egc/ (parte interessada); https://www.otochile.cl/ (parte interessada)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "Academia Ordo Templi Orientis (AOTO)",
    tipo: "O.T.O.",
    origem: "Fundada em 2011; sociedade de estudos com membros iniciados da O.T.O. e afiliados acadêmicos. Entrada só por convite.",
    estado: "Ativa; conferência 'Crowley and the Continent' anunciada para 24/05/2026 em Gotemburgo.",
    contato: "academia@oto.org",
    site: "https://www.oto.org/news0326.html",
    fonte: "https://www.oto.org/news0326.html (parte interessada)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "O.T.O. — Grande Loja dos EUA (USGL)",
    tipo: "O.T.O.",
    origem: "Criada em 1996 (Sabazius X° nomeado Grão-Mestre Nacional). Em 28/02/2014 tinha 1.508 membros em 62 corpos locais (Wikipédia, com base no relatório anual).",
    estado: "Ativa; mantém biblioteca digital pública e página sobre a A∴A∴.",
    contato: "Página de contatos do site",
    site: "https://oto-usa.org/",
    fonte: "https://oto-usa.org/thelema/aa/ (parte interessada); https://en.wikipedia.org/wiki/Ordo_Templi_Orientis",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "O.T.O. — Grande Loja do Reino Unido",
    tipo: "O.T.O.",
    origem: "Criada em 2005 (Frater Hyperion X°).",
    estado: "Listada pela IHQ.",
    contato: "Pelo site",
    site: "https://www.oto-uk.org",
    fonte: "https://www.oto.org/ (lista); https://en.wikipedia.org/wiki/Ordo_Templi_Orientis",
    conferido: "02/11/2026",
    status: "Citado"
  },
  {
    nome: "O.T.O. — Grande Loja da Austrália",
    tipo: "O.T.O.",
    origem: "Carta de abril de 2006 (Frater Shiva X°).",
    estado: "Listada pela IHQ.",
    contato: "Pelo site",
    site: "https://www.otoaustralia.org.au",
    fonte: "https://www.oto.org/ (lista); https://en.wikipedia.org/wiki/Ordo_Templi_Orientis",
    conferido: "02/11/2026",
    status: "Citado"
  },
  {
    nome: "O.T.O. — Grande Loja da Croácia",
    tipo: "O.T.O.",
    origem: "Carta de maio de 2014 (Frater Abrasax X°).",
    estado: "Listada pela IHQ.",
    contato: "Pelo site",
    site: "https://www.oto.com.hr",
    fonte: "https://www.oto.org/ (lista); https://en.wikipedia.org/wiki/Ordo_Templi_Orientis",
    conferido: "02/11/2026",
    status: "Citado"
  },
  {
    nome: "O.T.O. — Grande Loja da Itália",
    tipo: "O.T.O.",
    origem: "Carta de maio de 2014 (Frater Phanes X°).",
    estado: "Listada pela IHQ.",
    contato: "Pelo site",
    site: "https://www.otoitalia.it",
    fonte: "https://www.oto.org/ (lista); https://en.wikipedia.org/wiki/Ordo_Templi_Orientis",
    conferido: "02/11/2026",
    status: "Citado"
  },

  /* ===== Dissidências e ramos da O.T.O. ===== */
  {
    nome: "Typhonian Order (antiga Typhonian O.T.O. / T.O.T.O.)",
    tipo: "dissidência",
    origem: "Kenneth Grant recebeu carta de Germer para um Acampamento na Inglaterra em 1951 e foi expulso em 20/07/1955 (caso da New Isis Lodge). Nos anos 1970 passou a se dizer O.H.O.; primeiro anúncio da Typhonian O.T.O. em 1973. Um documento que nomearia Grant sucessor de Crowley foi exposto como fraude (Staley 2008).",
    estado: "Ativa no Reino Unido; depois da morte de Grant (2011) é dirigida por Michael Staley (Wikipédia). Site oficial da ordem: não encontrado. A Starfire Publishing (Londres) publica a obra de Grant e a 'tradição tifoniana', mas a página dela não diz que fala pela ordem.",
    contato: "Não confirmado (da ordem). Editora ligada à tradição: admin@starfirepublishing.co.uk · BCM Starfire, London WC1N 3XX",
    site: "https://www.starfirepublishing.co.uk/about_starfire_publishing.htm",
    fonte: "https://en.wikipedia.org/wiki/Typhonian_Order; https://en.wikipedia.org/wiki/Ordo_Templi_Orientis; https://www.starfirepublishing.co.uk/about_starfire_publishing.htm",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  
  
  
  {
    nome: "Holy Order of Ra Hoor Khuit (H.O.O.R.)",
    tipo: "dissidência",
    origem: "Citada como cisão pós-Motta liderada por Ray Eales (Open Source Esoteric Society). O próprio site se descreve como grupo thelêmico que trabalha os 'mistérios menores e maiores' da tradição ocidental ligados ao Livro da Lei.",
    estado: "Site ativo em 2026 (© 2026 e.v.).",
    contato: "Formulário na página Contact do site",
    site: "https://www.hoor.org/",
    fonte: "https://www.hoor.org/ (parte interessada); https://openesoterics.com/wiki/society-ordo-templi-orientis/",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "O.T.O. suíça de Hermann Joseph Metzger (Stein, Appenzell)",
    tipo: "dissidência",
    origem: "Metzger mantinha em Stein (Appenzell, Suíça) uma 'Abbey of Thelema' e a Psychosophical Society; segundo a resenha do 93current, Sascha Germer depois passou a preferir Metzger como sucessor. Metzger morreu em 1990 (dossiê de Peter-R. Koenig).",
    estado: "Estado atual: não confirmado.",
    contato: "Não confirmado",
    site: "",
    fonte: "https://www.parareligion.ch/sunrise/thelema.htm (pesquisador crítico das ordens); http://93current.de/node/59",
    conferido: "02/11/2026",
    status: "Citado"
  },
  {
    nome: "'O.T.O. Foundation'",
    tipo: "dissidência",
    origem: "Pedido na pauta. Nenhuma organização com este nome foi encontrada nas buscas.",
    estado: "Não confirmado.",
    contato: "Não confirmado",
    site: "",
    fonte: "Buscas na web em 02/11/2026 sem resultado relevante",
    conferido: "02/11/2026",
    status: "Não confirmado"
  },

  /* ===== Outras ordens e grupos thelêmicos ===== */
  {
    nome: "Thelemic Order of the Golden Dawn / Order of the Thelemic Golden Dawn (T∴G∴D∴)",
    tipo: "ordem",
    origem: "Fundada no equinócio vernal de 1990 em Los Angeles por David Cherubim (e, segundo a Wikipédia, Christopher Hyatt). O site praemonstro.com se descreve como 'Outer Order' de código aberto, 'in service to A.A.', afiliado à TGD e à TTO, com materiais de autoiniciação públicos.",
    estado: "Ativa em formato aberto (autoiniciação). O site antigo otaan.org não abriu (falha de SSL/TLS).",
    contato: "Formulário de contato do site praemonstro.com",
    site: "https://www.praemonstro.com/",
    fonte: "https://www.praemonstro.com/ (parte interessada); https://en.wikipedia.org/wiki/Christopher_Hyatt (já usada em personagens.js)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "The Thelemic Order (TTO) e Ecclesia Gnostica Heterodox",
    tipo: "ordem",
    origem: "Organização e igreja incorporada no estado de Delaware (EUA), EIN 84-3433327. Diz ser uma 'denominação de Thelema socialmente progressista e inclusiva'. Sua igreja é a Ecclesia Gnostica Heterodox.",
    estado: "Ativa; filiação correspondente gratuita.",
    contato: "secretarygeneral@thelemicorder.io",
    site: "https://www.thelemicorder.io/",
    fonte: "https://www.thelemicorder.io/ e https://www.thelemicorder.io/contact/ (parte interessada)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "Ordo Astri (Hermetic Order of the Star and Snake)",
    tipo: "ordem",
    origem: "Ordem hermética de ensino ligada a Oliver St. John; © 2000–2026. Usa ritual, mantra e ioga. Na página inicial não se chama de 'thelêmica', mas publica artigos sobre Babalon e Nuit.",
    estado: "Ativa; aceita candidatos ao 'Practical Course (Probationership)'.",
    contato: "Formulário em https://www.ordoastri.org/contact/",
    site: "https://www.ordoastri.org/",
    fonte: "https://www.ordoastri.org/ (parte interessada)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "Horus-Maat Lodge (Maat Magick)",
    tipo: "ordem",
    origem: "A Wikipédia diz que a corrente tifoniana foi decisiva para o movimento de Maat Magick de Nema Andahadna. O vínculo da loja com Nema não foi lido no próprio site.",
    estado: "Site no ar (só o título foi lido).",
    contato: "Não confirmado",
    site: "https://www.horusmaatlodge.com/",
    fonte: "https://www.horusmaatlodge.com/; https://en.wikipedia.org/wiki/Typhonian_Order",
    conferido: "02/11/2026",
    status: "Citado"
  },
  {
    nome: "Thelemic Union",
    tipo: "site",
    origem: "Site/grupo de divulgação ('Spreading the Philosophy of Thelema'), com materiais de autoestudo, estudo em grupo e cursos.",
    estado: "Ativo (posts de 2026). Publica textos de opinião política.",
    contato: "Pelo site",
    site: "https://thelemicunion.com/",
    fonte: "https://thelemicunion.com/ (parte interessada)",
    conferido: "02/11/2026",
    status: "Conferido"
  },

  /* ===== Bibliotecas e sites de referência ===== */
  {
    nome: "Hermetic Library (hermetic.com)",
    tipo: "biblioteca",
    origem: "Biblioteca tradicional de textos de Crowley e do esoterismo ocidental.",
    estado: "BLOQUEADO nesta pesquisa: página de verificação Cloudflare 'Just a moment...' (HTTP 403). Parei aqui, sem contornar.",
    contato: "—",
    site: "https://hermetic.com/",
    fonte: "https://hermetic.com/ (tentativa em 02/11/2026)",
    conferido: "02/11/2026",
    status: "Não confirmado"
  },
  {
    nome: "Internet Sacred Text Archive — categoria Thelema",
    tipo: "biblioteca",
    origem: "Arquivo de textos religiosos; o antigo endereço /oto/ redireciona para a categoria 'Thelema Books and Texts'. O site antigo fica em archive.sacred-texts.com.",
    estado: "Página aberta pelo web_fetch (HTTP 200); por script direto voltou 403, sem página de desafio. Não insisti.",
    contato: "—",
    site: "https://sacred-texts.com/categories/thelema",
    fonte: "https://sacred-texts.com/categories/thelema",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "Keep Silence (keepsilence.org)",
    tipo: "site",
    origem: "Projetos digitais: scans da The Equinox, Liber Legis manuscrito com legendas, banco de gematria (Liber Thoth), mapa histórico de corpos locais da O.T.O., notas sobre Enochiano, relógio thelêmico, templo VR da Golden Dawn.",
    estado: "Ativo.",
    contato: "—",
    site: "https://keepsilence.org/",
    fonte: "https://keepsilence.org/",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "Thelemapedia",
    tipo: "site",
    origem: "Wiki que se apresenta como 'a enciclopédia original de Thelema e Magick', focada em Crowley.",
    estado: "Ativo (MediaWiki).",
    contato: "—",
    site: "https://thelemapedia.org/",
    fonte: "https://thelemapedia.org/index.php/Main_Page",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "LAShTAL.com",
    tipo: "site",
    origem: "Site e fórum sobre o legado de Crowley, lançado por Paul Feazey; descrito em 2008 como talvez o principal fórum thelêmico.",
    estado: "Não acessível nesta pesquisa (falha de conexão). Estado atual: não confirmado.",
    contato: "—",
    site: "https://www.lashtal.com/",
    fonte: "http://www.93current.de/node/72 (resenha antiga)",
    conferido: "02/11/2026",
    status: "Não confirmado"
  },
  {
    nome: "The Ordo Templi Orientis Phenomenon (parareligion.ch)",
    tipo: "site",
    origem: "Arquivo de Peter-Robert Koenig: estudo psicossociológico e etnográfico da O.T.O. e grupos vizinhos, com documentos, cartas, processos e sucessões. Inclui dossiês sobre o Brasil.",
    estado: "Ativo. Ponto de vista crítico e às vezes irônico; é fonte primária de documentos, mas não é neutra.",
    contato: "—",
    site: "https://www.parareligion.ch/",
    fonte: "https://www.parareligion.ch/",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "OTO USGL Library — William E. Heidrick Memorial Library",
    tipo: "biblioteca",
    origem: "Biblioteca da Grande Loja dos EUA: acervo físico com catálogo, biblioteca digital pública e uma biblioteca privada para membros.",
    estado: "Ativa.",
    contato: "—",
    site: "https://lib.oto-usa.org/",
    fonte: "https://lib.oto-usa.org/ (parte interessada)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "The Invisible Basilica of Sabazius",
    tipo: "site",
    origem: "Site do Grão-Mestre Nacional da O.T.O.-EUA: Liber XV anotado, santos gnósticos, rituais, discursos e ensaios.",
    estado: "Ativo.",
    contato: "—",
    site: "https://sabazius.oto-usa.org/",
    fonte: "https://sabazius.oto-usa.org/ (parte interessada)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "The 100th Monkey Press",
    tipo: "biblioteca",
    origem: "Bibliografia de Crowley, Victor B. Neuburg e Frater Achad, com textos para download.",
    estado: "Ativo.",
    contato: "Página 'Contact Us' do site",
    site: "https://www.100thmonkeypress.com/",
    fonte: "https://www.100thmonkeypress.com/",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "Thelema 101",
    tipo: "site",
    origem: "Introdução à religião de Thelema: Crowley, Livro da Lei, Estela da Revelação, Magick, calendário e organizações.",
    estado: "Ativo.",
    contato: "Página de contato do site",
    site: "https://www.thelema101.com/",
    fonte: "https://www.thelema101.com/",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "The 93 Current (93current.de)",
    tipo: "site",
    origem: "Diretório comentado de sites thelêmicos (em alemão/inglês).",
    estado: "No ar, mas as resenhas são de 2008–2009; usar como registro histórico.",
    contato: "—",
    site: "http://93current.de/",
    fonte: "http://93current.de/node/59",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "Open Source Esoteric Society — ThelemaWiki",
    tipo: "site",
    origem: "Wiki e biblioteca de esoterismo (verbetes atribuídos à 'ThelemaPedia Community').",
    estado: "Ativo (verbete de 17/05/2026). Tom opinativo em alguns verbetes.",
    contato: "—",
    site: "https://openesoterics.com/",
    fonte: "https://openesoterics.com/wiki/society-ordo-templi-orientis/",
    conferido: "02/11/2026",
    status: "Conferido"
  },

  /* ===== O.T.O. na América Latina e em Portugal ===== */
  {
    nome: "O.T.O. Brasil — Seção Nacional Brasileira",
    tipo: "O.T.O.",
    origem: "Listada pela IHQ como 'O.T.O. Brazil'. Corpos locais e contatos já estão em linhagens.js (o corpo 'Opus Solis' foi excluído a pedido do usuário).",
    estado: "Ativa.",
    contato: "secretaria@otobr.com (ver linhagens.js)",
    site: "https://www.otobr.com",
    fonte: "https://www.oto.org/ (lista); https://www.otobr.com (título do site: 'Seção Nacional Brasileira'; parte interessada)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "O.T.O. Argentina — Oasis ShivaJi (Buenos Aires)",
    tipo: "O.T.O.",
    origem: "Listado pela IHQ como 'O.T.O. Argentina'. Diz ser o 'único corpo oficial da O.T.O. na Argentina'. Publicou em 07/09/2024 uma lista de corpos oficiais na América Latina.",
    estado: "Ativo (posts até maio de 2025).",
    contato: "oasis.shivaji.oto@gmail.com",
    site: "https://oasisshivaji.blogspot.com",
    fonte: "https://www.oto.org/ (lista); https://oasisshivaji.blogspot.com/ (parte interessada)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "O.T.O. Chile — Oasis Perdurabo (Santiago)",
    tipo: "O.T.O.",
    origem: "Acampamento autorizado em 18/06/2010; elevado a Oásis em 15/09/2015 (resolução 150917.09). Diz ser o único corpo oficial no Chile, com templo no vale de Santiago.",
    estado: "Ativo.",
    contato: "secretaria@otochile.cl",
    site: "https://www.otochile.cl",
    fonte: "https://www.oto.org/ (lista); https://www.otochile.cl/ (parte interessada)",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "O.T.O. México (seção nacional; Campamentos Azur Gemado, Ciudad de las Pirámides, Halcón del Silencio)",
    tipo: "O.T.O.",
    origem: "Listada pela IHQ como 'O.T.O. Mexico'. Campamentos listados pelo Oasis ShivaJi (2024).",
    estado: "O site oto-mexico.org não abriu: erro de certificado SSL/TLS. Estado atual: só por citação.",
    contato: "azurgemado@oto-mexico.org · ciudaddelaspiramides@oto-mexico.org · halcondelsilencio@oto-mexico.org (segundo a lista de 2024)",
    site: "https://oto-mexico.org",
    fonte: "https://www.oto.org/ (lista); https://oasisshivaji.blogspot.com/2024/09/listado-de-cuerpos-oficiales-de-la-oto.html",
    conferido: "02/11/2026",
    status: "Citado"
  },
  {
    nome: "O.T.O. Costa Rica — Campamento Serpiente Secreta (Heredia)",
    tipo: "O.T.O.",
    origem: "Diz ser corpo constituído pelo Gran Consejo Supremo; Missa Gnóstica e iniciações de Minerval ao III°. Não está na lista de países da IHQ.",
    estado: "Ativo (site em WordPress; otocr.org redireciona para otocr.wordpress.com).",
    contato: "bodymaster@otocr.org (segundo a lista de 2024)",
    site: "https://otocr.wordpress.com",
    fonte: "https://otocr.wordpress.com (parte interessada); https://oasisshivaji.blogspot.com/2024/09/listado-de-cuerpos-oficiales-de-la-oto.html",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "O.T.O. Equador — Campamento (Guayaquil)",
    tipo: "O.T.O.",
    origem: "Diz ser corpo constituído pelo Gran Consejo Supremo; Missa Gnóstica e iniciações de Minerval ao III°. Não está na lista de países da IHQ.",
    estado: "Ativo.",
    contato: "info@otoecuador.com (segundo a lista de 2024)",
    site: "https://otoecuador.com/",
    fonte: "https://otoecuador.com/ (parte interessada); https://oasisshivaji.blogspot.com/2024/09/listado-de-cuerpos-oficiales-de-la-oto.html",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "O.T.O. Panamá — Campamento Valle de Nuit (Boquete, Chiriquí)",
    tipo: "O.T.O.",
    origem: "Constituído em 30/03/2023; diz ser o primeiro corpo local oficial da O.T.O. no Panamá. Não está na lista de países da IHQ.",
    estado: "Ativo.",
    contato: "ordotempliorientispanama@gmail.com (segundo a lista de 2024)",
    site: "https://www.otopanama.org/",
    fonte: "https://www.otopanama.org/ (parte interessada); https://oasisshivaji.blogspot.com/2024/09/listado-de-cuerpos-oficiales-de-la-oto.html",
    conferido: "02/11/2026",
    status: "Conferido"
  },
  {
    nome: "O.T.O. Portugal — Fernando Pessoa Oasis (Porto)",
    tipo: "O.T.O.",
    origem: "Listado pela IHQ como 'O.T.O. Portugal'. Corpo local sediado no Porto; Missa Gnóstica aberta ao público.",
    estado: "Ativo (© 2026; agenda de eventos).",
    contato: "Formulário de contato do site (nenhum e-mail publicado)",
    site: "https://oto-pt.org",
    fonte: "https://www.oto.org/ (lista); https://oto-pt.org/ (parte interessada)",
    conferido: "02/11/2026",
    status: "Conferido"
  }
];
