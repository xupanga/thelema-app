/* Linhagens, contatos, sites e histórias de Thelema.
   Cada item traz a fonte e o status de verificação.
   Status: "Conferido" = aberto nesta pesquisa (02/11/2026);
           "Citado" = vem de outra fonte, não aberto agora;
           "Pendente" = precisa ser conferido. */

const AA_LINHAGENS = [
  {
    nome: "Origem: A∴A∴ (1907)",
    origem: "Fundada em 1907 por Aleister Crowley e George Cecil Jones. A ordem diz ter origem interior antiga; a forma exterior começa em 1906-1907.",
    estado: "Não há chefe universal desde a morte de Crowley (1947).",
    contato: "—",
    fonte: "thelema.org/aa (Conferido); en.wikipedia.org — A∴A∴ (Conferido)",
    status: "Conferido"
  },
  {
    nome: "Linhagem Jane Wolfe (Soror Estai) → Phyllis Seckler (Soror Meral)",
    origem: "Jane Wolfe foi admitida como Probationer em 11/06/1921 em Cefalú. Admitiu Phyllis Seckler em 03/06/1940. Seckler atingiu o Conhecimento e Conversação do Santo Anjo Guardião em 01/07/1952, com confirmação de Karl Germer.",
    estado: "College of Thelema (fundado em 1973) e Temple of Thelema (1987, com James A. Eshelman e Anna-Kria King). Eshelman foi designado sucessor de Seckler na linhagem e chanceler do College.",
    contato: "Admissões (Cancellarius): admissions@collegeofthelema.org",
    fonte: "thelema.org/aa (Conferido); en.wikipedia.org — A∴A∴ (Conferido)",
    status: "Conferido"
  },
  {
    nome: "Karl Germer (Frater Saturnus) — depois de 1947",
    origem: "Membro mais antigo da A∴A∴ vivo na morte de Crowley (8°=3°). Crowley o indicou como sucessor na O.T.O. em carta de junho de 1947.",
    estado: "Segundo o thelema.org/aa, Germer nunca assumiu o governo da A∴A∴; depois da morte dele nenhum chefe central apareceu. A Wikipédia diz que ele dirigiu a 'ordem exterior'. As duas fontes divergem no grau de comando.",
    contato: "—",
    fonte: "thelema.org/aa (Conferido em 02/11/2026); en.wikipedia.org — A∴A∴, seção After Crowley, citando Sutin (2002), p. 419 (Conferido)",
    status: "Conferido"
  },
  {
    nome: "Ramificação David Shoemaker (International College of Thelema)",
    origem: "Ramo da linha Jane Wolfe/Phyllis Seckler. Segundo a Wikipédia, Seckler confirmou a autoridade de David Shoemaker para 'admitir, supervisionar e treinar' iniciados da A∴A∴.",
    estado: "Ativa (onestarinsight.org; idade mínima de 21 anos). A carta de Seckler de 13/10/2000 está publicada em totss.org/warrant. Ligada ao Temple of the Silver Star (totss.org), que diz não ser afiliado ao College of Thelema. Fontes da própria organização (parte interessada).",
    contato: "admissions@onestarinsight.org · Temple of the Silver Star no Brasil: brazil@totss.org",
    fonte: "onestarinsight.org e totss.org/warrant (Conferido em 02/11/2026, parte interessada); en.wikipedia.org — A∴A∴, seção After Crowley (Conferido)",
    status: "Conferido (parte interessada)"
  },
  {
    nome: "A∴A∴ 'Outer College' (a A∴A∴ em aliança com a O.T.O.)",
    origem: "Diz ter 'cadeia de sucessão sem quebra'. A Grande Loja da O.T.O. nos EUA a apresenta como a A∴A∴ com quem trabalha em aliança e que publica The Equinox.",
    estado: "Ativa; trabalho individual, gratuito, sem lojas. Não confirmado se é a linha de J. Daniel Gunther (aluno de Motta).",
    contato: "secretary@outercol.org · Chancellor, BM ANKH, London WC1N 3XX",
    fonte: "outercol.org e oto-usa.org/thelema/aa (Conferido em 02/11/2026)",
    status: "Conferido (parte interessada + O.T.O.)"
  },
  {
    nome: "Linhagem Marcelo Ramos Motta (Brasil)",
    origem: "Motta (1931–1987) foi membro da A∴A∴ no Brasil e teve vários alunos. Segundo a Wikipédia, o aluno J. Daniel Gunther faz parte dessa linhagem.",
    estado: "Motta morreu em 1987, em Teresópolis segundo Euclydes. A linhagem se dividiu entre seus alunos.",
    contato: "Pendente",
    fonte: "en.wikipedia.org — Marcelo Ramos Motta (Conferido); A∴A∴ (Conferido)",
    status: "Conferido"
  },
  {
    nome: "Linhagem Israel Regardie → Gerald Suster",
    origem: "Ligada a Crowley pelo secretário Israel Regardie e pelo aluno dele, Gerald Suster.",
    estado: "Pendente de conferência de contatos.",
    contato: "Pendente",
    fonte: "en.wikipedia.org — A∴A∴ (Conferido, por citação)",
    status: "Citado"
  },
  {
    nome: "Linhagem Grady McMurtry e Charles Stansfeld Jones",
    origem: "A Wikipédia cita outras linhagens que passam por Grady McMurtry (O.T.O., 1969) e Charles Stansfeld Jones.",
    estado: "Pendente de conferência.",
    contato: "Pendente",
    fonte: "en.wikipedia.org — A∴A∴ (Conferido, por citação)",
    status: "Citado"
  }
];

const OTO_CONTATOS = [
  { nome: "Sede internacional (IHQ) — Secretário-Geral", contato: "sg@oto.org", site: "https://www.oto.org/", status: "Conferido" },
  { nome: "Tesoureiro-Geral", contato: "tg@oto.org", site: "https://www.oto.org/", status: "Conferido" },
  { nome: "Secretaria de Iniciações", contato: "iis@oto.org", site: "https://www.oto.org/", status: "Conferido" },
  { nome: "Webmaster (site da IHQ)", contato: "webmaster@oto.org", site: "https://www.oto.org/", status: "Conferido" },
  { nome: "O.T.O. Brasil — Seção Nacional Brasileira (aberta em 1995)", contato: "secretaria@otobr.com · tesouraria@otobr.com", site: "https://otobr.com/", status: "Conferido (lista oficial lida em 02/11/2026)", fonte: "otobr.com, página inicial, lista Corpos Locais Operantes no Brasil (Conferido em 02/11/2026)" },
  { nome: "Oásis Quetzalcoatl (Rio de Janeiro, RJ)", contato: "secretaria@quetzalcoatl-oto.org · tesouraria@quetzalcoatl-oto.org", site: "https://quetzalcoatl-oto.org/", status: "Conferido na lista oficial da Seção Nacional", fonte: "otobr.com, página inicial, lista Corpos Locais Operantes no Brasil (Conferido em 02/11/2026)" },
  { nome: "Acampamento Olho do Sol (Curitiba, PR)", contato: "olhodosol.curitiba@gmail.com · tesouraria@olhodosoloto.org", site: "https://olhodosoloto.org/", status: "Conferido na lista oficial da Seção Nacional (o formulário do site continua atrás de verificação)", fonte: "otobr.com, página inicial, lista Corpos Locais Operantes no Brasil (Conferido em 02/11/2026)" },
  { nome: "Acampamento Sub Lege Libertas (Mairiporã, SP)", contato: "secretariosublegelibertas@gmail.com · tesoureirosublegelibertas@gmail.com", site: "https://otobr.com/", status: "Conferido na lista oficial da Seção Nacional (o corpo fica em Mairiporã, não na capital)", fonte: "otobr.com, página inicial, lista Corpos Locais Operantes no Brasil (Conferido em 02/11/2026)" },
  
  { nome: "Acampamento Pansofia (Santos, SP)", contato: "pansofia.secretaria@gmail.com", site: "https://otobr.com/", status: "Conferido na lista oficial da Seção Nacional", fonte: "otobr.com, página inicial, lista Corpos Locais Operantes no Brasil (Conferido em 02/11/2026)" },
  { nome: "Acampamento Pantagruel (Niterói, RJ)", contato: "secretariapantagruel@gmail.com · tesourariapantagruel@gmail.com", site: "https://otobr.com/", status: "Conferido na lista oficial da Seção Nacional", fonte: "otobr.com, página inicial, lista Corpos Locais Operantes no Brasil (Conferido em 02/11/2026)" },
  { nome: "Acampamento Sothis (Brasília, DF)", contato: "secretariasothis@gmail.com · tesourariasothis@gmail.com", site: "https://otobr.com/", status: "Conferido na lista oficial da Seção Nacional", fonte: "otobr.com, página inicial, lista Corpos Locais Operantes no Brasil (Conferido em 02/11/2026)" },
  { nome: "Acampamento Amaru Mach'ay (Ananindeua, PA)", contato: "amarumachay93@gmail.com", site: "https://otobr.com/", status: "Conferido na lista oficial da Seção Nacional", fonte: "otobr.com, página inicial, lista Corpos Locais Operantes no Brasil (Conferido em 02/11/2026)" },
];

const SITES_THELEMA = [
  { nome: "College and Temple of Thelema (linha Jane Wolfe / A∴A∴)", url: "https://thelema.org/aa", tipo: "A∴A∴", status: "Conferido" },
  { nome: "O.T.O. — Sede internacional", url: "https://www.oto.org/", tipo: "O.T.O.", status: "Conferido" },
  { nome: "O.T.O. Brasil (Seção Nacional)", url: "https://otobr.com/", tipo: "O.T.O.", status: "Conferido" },
  { nome: "Oásis Quetzalcoatl (O.T.O. Rio de Janeiro)", url: "https://quetzalcoatl-oto.org/", tipo: "O.T.O.", status: "Conferido (HTTP 200)" },
  { nome: "O.T.O. EUA (Grande Loja)", url: "https://www.oto-usa.org/", tipo: "O.T.O.", status: "Citado na lista da IHQ" },
  { nome: "O.T.O. Reino Unido (Grande Loja)", url: "https://www.oto-uk.org", tipo: "O.T.O.", status: "Citado na lista da IHQ" },
  { nome: "O.T.O. Austrália (Grande Loja)", url: "https://www.otoaustralia.org.au", tipo: "O.T.O.", status: "Citado na lista da IHQ" },
  { nome: "Sabazius — A Basílica Invisível (O.T.O.-EUA)", url: "https://sabazius.oto-usa.org/", tipo: "Textos O.T.O.", status: "Citado pela Wikipédia" },
  { nome: "Parareligion (pesquisa sobre O.T.O. e Thelema)", url: "https://www.parareligion.ch/", tipo: "Pesquisa histórica", status: "Citado pela Wikipédia" },
  { nome: "Ordem A∴A∴ — PDFs (ordoaa.com.br)", url: "http://www.ordoaa.com.br/", tipo: "Biblioteca de PDFs", status: "Erro de DNS nesta pesquisa" },
  { nome: "Espaço Novo Éon", url: "http://www.espaconovoaeon.com.br/", tipo: "Textos em português", status: "Citado pela Wikipédia; links inativos desde 2019" },
  { nome: "Thelemic Order of the Golden Dawn (fundada em 1990, Los Angeles, por Christopher Hyatt e David Cherubim)", url: "https://www.otaan.org/", tipo: "Ordem thelêmica (não é O.T.O. nem A∴A∴)", status: "Citado pela Wikipédia (en); não aberto nesta pesquisa" }
];

/* Sites brasileiros antigos (Yahoo/Geocities) — situação da busca. */
const YAHOO_BRASIL = {
  situacao: "A Wayback Machine respondeu de forma irregular. Consultas de índice deram 503 ou timeout. Consultas em br.geocities.com funcionaram, mas só trouxeram fotos e páginas pessoais, sem Thelema. A consulta em geocities.com (domínio inteiro) deu timeout nas duas tentativas. Páginas diretas abriram.",
  capturas_conferidas: [
    "quetzalcoatl-oto.org — 15 capturas no índice, de 2007 a 2014 (ex.: 20070818232211, 20080509134538, 20110903180217)",
    "geocities.com (raiz) — captura de 02/01/2009, apenas redireciona para geocities.yahoo.com"
  ],
  trajetorias: [
    "1. Repetir a consulta de índice por domínio, com limite pequeno: geocities.com, geocities.ws, geocities.yahoo.com.br e grupos.yahoo.com.br. Filtro: thelema, crowley, oto, telema.",
    "2. Capturas de quetzalcoatl-oto.org: abrir as capturas de 2008 e 2010 para listar as páginas internas (agenda, afiliação, textos).",
    "3. Yahoo Grupos: consulta 'grupos.yahoo.com.br/group/*thelema*' voltou vazia (round 5). Tentar outros termos: 'oto', 'crowley', 'magick' e nomes de grupos citados no Olho do Sol (Novo Aeon, Therion, Laylah, Nova Ísis).",
    "3b. Consulta 'geocities.com/*thelema*' voltou vazia (round 5). Isso não prova que não há páginas: o índice pode estar incompleto.",
    "4. Links da Wikipédia pt que apontam para Espaço Novo Éon e arteMagicka: abrir na Wayback o último snapshot antes de 2019.",
    "5. Motta e Madras: procurar sites de editoras e fóruns brasileiros que vendiam os Livros de Thelema (1997–1998)."
  ]
};

const HISTORIAS = [
  { ano: "1895–1906", titulo: "Origem da O.T.O.", texto: "Carl Kellner funda a O.T.O. ligada à maçonaria. Theodor Reuss a dirige depois, até 1923." },
  { ano: "1912–1913", titulo: "Crowley na O.T.O.", texto: "Crowley é iniciado por Reuss no início dos anos 1910. Escreve a Missa Gnóstica em 1913, que vira o rito central da Ecclesia Gnostica Catholica." },
  { ano: "1921–1925", titulo: "Crowley assume a O.T.O.", texto: "Reuss sofre um AVC em 1920. Crowley se proclama Outer Head em 1921. Reuss morre em 1923. Em 1925, uma conferência de Grão-Mestres elege Crowley." },
  { ano: "1947", titulo: "Morte de Crowley e sucessão", texto: "Crowley indica Karl Germer como sucessor na O.T.O. Germer morre em 1962 sem indicar sucessor. A disputa começa." },
  { ano: "1955", titulo: "Expulsão de Kenneth Grant", texto: "Germer expulsa Grant da O.T.O. Grant funda depois a Typhonian O.T.O. (que virou Typhonian Order)." },
  { ano: "1969", titulo: "Grady McMurtry", texto: "McMurtry, com a carta de 'autorização de emergência' de Crowley, assume a O.T.O. Ele incorpora a organização na Califórnia em 1979." },
  { ano: "1975", titulo: "Motta reivindica o cargo de O.H.O.", texto: "Motta publica 'The Commentaries of AL' e se declara Outer Head. Em 1978 registra a Society O.T.O. no Tennessee; em 1981 processa a Samuel Weiser pelos direitos de Crowley." },
  { ano: "1981–1988", titulo: "Processos de Motta nos EUA", texto: "Motta perde a ação contra a Weiser no Maine (06/12/1984; apelação negada em 29/07/1985, 768 F.2d 481, 1st Cir.). Na Califórnia, o juiz Legge reconhece a O.T.O. de McMurtry como continuação legal (10/07/1985); a Suprema Corte recusa rever o caso em 11/01/1988." },
  { ano: "1979–1986", titulo: "EGC separada e reunida", texto: "McMurtry separa a Ecclesia Gnostica Catholica em 1979. Em 1986, o sucessor Hymenaeus Beta a reintegra na O.T.O." },
  { ano: "1987", titulo: "Morte de Motta e sucessores", texto: "Motta morre em 26/08/1987. Daniel Ben Stone (Society O.T.O.) e Ray Eales (H.O.O.R., 1991) publicam obras dele. Claudia Canuto de Menezes dá uma declaração em 2000 que parece apoiar Eales." },
  { ano: "2014", titulo: "Hymenaeus Beta eleito de jure", texto: "Cinco Grão-Mestres Nacionais elegem Hymenaeus Beta como 'de jure' Outer Head em 14/10/2014." },
  { ano: "1935–1949", titulo: "Agape Lodge (Califórnia, EUA)", texto: "Loja da O.T.O. fundada por Wilfred Talbot Smith em Hollywood, em 1935. Depois da Segunda Guerra, foi a única organização da O.T.O. que sobreviveu nos EUA, segundo a Wikipédia. Crowley e Germer criticaram a liderança de Smith e Germer nomeou Jack Parsons como chefe em 1942. Smith saiu da O.T.O. Em 1946, uma sociedade de Parsons com L. Ron Hubbard e Sara Northrup terminou em processo judicial, que foi resolvido fora do tribunal. A loja parou de se reunir em 1949. Fonte: en.wikipedia.org — Agape Lodge (versão de Starr 2003 e Pendle 2005, citadas no artigo; alegações de crimes não foram confirmadas)." },
  { ano: "1990", titulo: "Thelemic Order of the Golden Dawn", texto: "Christopher Hyatt (ex-membro da O.T.O., IX°) e David Cherubim fundam a ordem em Los Angeles, no equinócio de primavera de 1990. Hyatt tinha sido iniciado na O.T.O. em 1987 por Lon Milo DuQuette. Fonte: en.wikipedia.org — Christopher Hyatt (citando DuQuette 2020 e Greer 2003)." },
  { ano: "1946", titulo: "Caso Parsons × Hubbard × Northrup", texto: "Parsons associa-se a Hubbard e Northrup para comprar iates. Hubbard e Northrup ficam com o dinheiro e compram um iate para si. Parsons processa em Dade County (EUA) em julho de 1946; o caso é resolvido fora do tribunal com ressarcimento parcial. Fonte: en.wikipedia.org — Agape Lodge (citando Miller 2014 e Pendle 2005)." }
];
