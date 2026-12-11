/* Dados verificados do projeto thelema.wiki.
   Cada item tem uma fonte. Quando a fonte é a Wikipédia em português,
   a data e o fato foram conferidos no artigo na data da pesquisa (02/11/2026).
   Itens com brasil:true são ligados ao Brasil. */

const EVENTOS = [
  {
    ano: 1875, data: "12 de outubro de 1875", brasil: false,
    titulo: "Nasce Edward Alexander Crowley",
    texto: "Nasce em Royal Leamington Spa, Inglaterra. Mais tarde fica conhecido como Aleister Crowley.",
    fonte: "Wikipédia pt — Aleister Crowley",
    url: "https://pt.wikipedia.org/wiki/Aleister_Crowley"
  },
  {
    ano: 1895, data: "1895 (origem tradicional)", brasil: false,
    titulo: "Origem tradicional da O.T.O.",
    texto: "A Ordo Templi Orientis (O.T.O.) é ligada a uma origem em 1895. A Wikipédia diz que ela possivelmente foi fundada em 1906 por Theodor Reuss e Franz Hartmann.",
    fonte: "Wikipédia pt — Ordo Templi Orientis",
    url: "https://pt.wikipedia.org/wiki/Ordo_Templi_Orientis"
  },
  {
    ano: 1904, data: "8 a 10 de abril de 1904", brasil: false,
    titulo: "O Livro da Lei é escrito no Cairo",
    texto: "Crowley diz que o texto foi ditado por Aiwass. Ele tem três capítulos, escritos um por dia, nos dias 8, 9 e 10 de abril. Esse é o Liber AL vel Legis, o núcleo de Thelema. Os thelemitas celebram esses três dias como o 'Três Dias da Escrita do Livro da Lei'.",
    fonte: "Wikipédia pt — Liber AL vel Legis",
    url: "https://pt.wikipedia.org/wiki/Liber_AL_vel_Legis"
  },
  {
    ano: 1912, data: "1912", brasil: false,
    titulo: "Preparação do Liber AL para The Equinox",
    texto: "Crowley prepara o Liber AL e seus comentários para serem publicados no vol. I de The Equinox.",
    fonte: "Wikipédia pt — Liber AL vel Legis",
    url: "https://pt.wikipedia.org/wiki/Liber_AL_vel_Legis"
  },
  {
    ano: 1915, data: "1915", brasil: false,
    titulo: "Agape Lodge No. 1 em Vancouver (Canadá)",
    texto: "Segundo a Wikipédia (en), em 1915 foi estabelecida a Agapé Lodge No. 1 de Vancouver. Richard Kaczynski (Perdurabo, PDF local, pág. 434) diz que Crowley, em Vancouver, ajudou a estabelecer a Agape Lodge como loja da O.T.O.",
    fonte: "en.wikipedia.org — Agape Lodge (Conferido); Richard Kaczynski, Perdurabo, edição revisada (pág. 434 do PDF local)",
    url: "https://en.wikipedia.org/wiki/Agape_Lodge"
  },
  {
    ano: 1923, data: "1923", brasil: false,
    titulo: "Comentários D e K",
    texto: "Crowley escreve o Comentário de Djeridensis (Comentário D), menor. Em 30 de agosto de 1923 ele escreve o Comentário K na Abadia de Thelema, em Cefalú (Sicília), até o versículo 20 do capítulo I.",
    fonte: "Wikipédia pt — Liber AL vel Legis",
    url: "https://pt.wikipedia.org/wiki/Liber_AL_vel_Legis"
  },
  {
    ano: 1925, data: "1925", brasil: false,
    titulo: "O Comento de Túnis e a reforma da O.T.O.",
    texto: "Na Tunísia, Crowley escreve o 'Comento' (ou Breve Comento), assinado como Ankh-f-n-Khonsu. Ele adverte contra discutir o conteúdo do livro. No mesmo ano, Crowley reformula a O.T.O., que passa a ser uma das principais organizações do movimento thelêmico.",
    fonte: "Wikipédia pt — Liber AL vel Legis; Ordo Templi Orientis",
    url: "https://pt.wikipedia.org/wiki/Liber_AL_vel_Legis"
  },
  {
    ano: 1938, data: "1938", brasil: false,
    titulo: "Edição privada do Liber AL em Londres",
    texto: "Primeira publicação conhecida do Livro da Lei como edição privada, em Londres. A edição americana é de 1942, mas traz a data de 1938.",
    fonte: "Wikipédia pt — Liber AL vel Legis",
    url: "https://pt.wikipedia.org/wiki/Liber_AL_vel_Legis"
  },
  {
    ano: 1947, data: "1 de dezembro de 1947", brasil: false,
    titulo: "Morte de Crowley em Hastings",
    texto: "Crowley morre em Hastings, Inglaterra, aos 72 anos.",
    fonte: "Wikipédia pt — Aleister Crowley",
    url: "https://pt.wikipedia.org/wiki/Aleister_Crowley"
  },
  {
    ano: 1976, data: "1976", brasil: true,
    titulo: "Marcelo Ramos Motta publica 'O Equinócio dos Deuses'",
    texto: "Publicação em português, particular, do Livro da Lei, organizada por Marcelo Ramos Motta. Segundo a Wikipédia, ele também publicou uma versão com interpretação versículo a versículo. Hoje esse livro é considerado uma raridade.",
    fonte: "Wikipédia pt — Liber AL vel Legis (seção Publicações)",
    url: "https://pt.wikipedia.org/wiki/Liber_AL_vel_Legis"
  },
  {
    ano: 1997, data: "1997", brasil: true,
    titulo: "Editora Madras publica 'Os Livros de Thelema'",
    texto: "Publicação em português pela Ed. Madras, ISBN 85-7374-017-5.",
    fonte: "Wikipédia pt — Liber AL vel Legis (seção Publicações)",
    url: "https://pt.wikipedia.org/wiki/Liber_AL_vel_Legis"
  },
  {
    ano: 1998, data: "1998", brasil: true,
    titulo: "Editora Madras publica 'Os Livros Sagrados de Thelema'",
    texto: "ISBN 85-86453-09-9. A Wikipédia dá Ed. Madras, mas o Open Library registra esse ISBN como da Editora Anúbis (1998).",
    fonte: "Wikipédia pt — Liber AL vel Legis (seção Publicações)",
    url: "https://pt.wikipedia.org/wiki/Liber_AL_vel_Legis"
  },
  {
    ano: 2004, data: "2004", brasil: true,
    titulo: "Edição comemorativa da Loja Quetzalcoatl / O.T.O.",
    texto: "Edição limitada e comemorativa do Liber AL vel Legis, feita pela Loja Quetzalcoatl (O.T.O.), do Rio de Janeiro.",
    fonte: "Wikipédia pt — Liber AL vel Legis",
    url: "https://pt.wikipedia.org/wiki/Liber_AL_vel_Legis"
  },
  {
    ano: 2017, data: "2017", brasil: true,
    titulo: "Editora Chave publica 'O Livro da Lei'",
    texto: "Tradução de Marina Della Valle, ISBN 8595710171.",
    fonte: "Wikipédia pt — Liber AL vel Legis (seção Publicações)",
    url: "https://pt.wikipedia.org/wiki/Liber_AL_vel_Legis"
  },
  {
    ano: 1962, data: "1962", brasil: true,
    titulo: "Motta publica 'Chamando os Filhos do Sol'",
    texto: "Segundo a Wikipédia (en), é o primeiro texto thelêmico publicado no Brasil. Motta depois o suprimiu por temor de repercussões políticas.",
    fonte: "en.wikipedia.org — Marcelo Ramos Motta",
    url: "https://en.wikipedia.org/wiki/Marcelo_Ramos_Motta"
  },
  {
    ano: 1981, data: "1981 a 1985", brasil: true,
    titulo: "Motta perde ação nos EUA pelos direitos de Crowley",
    texto: "Motta processa a Samuel Weiser pelos direitos autorais de Crowley (Maine, processo nº 81-0459-P). Perde em 06/12/1984; a apelação é negada em 29/07/1985 (768 F.2d 481). Quem reconheceu a O.T.O. de McMurtry como continuação legal foi o tribunal da Califórnia (10/07/1985). Não houve decisão em 1978, ano em que Motta registrou a Society O.T.O. no Tennessee.",
    fonte: "en.wikipedia.org — Marcelo Ramos Motta; en.wikipedia.org — Ordo Templi Orientis",
    url: "https://en.wikipedia.org/wiki/Marcelo_Ramos_Motta"
  },
  {
    ano: 1995, data: "8 a 17 de dezembro de 1995", brasil: true,
    titulo: "Chegada da O.T.O. ao Brasil",
    texto: "Uma comitiva de três membros da O.T.O. chega ao Rio. Faz as primeiras iniciações (14 e 16/12) e batismos da E.G.C. (17/12). Segundo o texto do Olho do Sol, a O.T.O. nunca tinha estado oficialmente no Brasil antes.",
    fonte: "Olho do Sol — A O.T.O. no Brasil",
    url: "https://olhodosoloto.org/a-o-t-o/a-o-t-o-no-brasil/"
  },
  {
    ano: 2000, data: "2000", brasil: true,
    titulo: "Nasce o Oásis Quetzalcoatl (RJ)",
    texto: "Substitui o Oásis Sol no Sul no Rio. Em 2008 vira Loja. Hoje é o corpo local mais antigo do Brasil.",
    fonte: "Olho do Sol — A O.T.O. no Brasil; Loja Quetzalcoatl (arquivo 2007)",
    url: "https://olhodosoloto.org/a-o-t-o/a-o-t-o-no-brasil/"
  },
  {
    ano: 2001, data: "2001", brasil: true,
    titulo: "I ENOTO em Paraty (RJ)",
    texto: "Primeiro Encontro Nacional da O.T.O. no Brasil, com cerca de 30 irmãos de todo o país.",
    fonte: "Olho do Sol — A O.T.O. no Brasil",
    url: "https://olhodosoloto.org/a-o-t-o/a-o-t-o-no-brasil/"
  },
  {
    ano: 2019, data: "2019", brasil: true,
    titulo: "III ENOTO (SANA, MG) e Acampamento Olho do Sol (Curitiba, PR)",
    texto: "Terceiro Encontro Nacional, sob coordenação do Oásis Quetzalcoatl. No mesmo ano nasce o Acampamento Olho do Sol no Paraná.",
    fonte: "Olho do Sol — A O.T.O. no Brasil",
    url: "https://olhodosoloto.org/a-o-t-o/a-o-t-o-no-brasil/"
  }
];

/* Itens brasileiros sem data confirmada pela fonte. Não entram na linha do tempo. */
const BRASIL_SEM_DATA = [
  {
    titulo: "Corpos locais ativos da O.T.O. no Brasil",
    texto: "Segundo a Wikipédia, há três: Oásis Quetzalcoatl (Rio de Janeiro), Acampamento Sub Lege Libertas (São Paulo), Acampamento Olho do Sol (Paraná). Data de fundação não confirmada.",
    fonte: "Wikipédia pt — Ordo Templi Orientis",
    url: "https://pt.wikipedia.org/wiki/Ordo_Templi_Orientis"
  },
  {
    titulo: "Influência de Crowley na música brasileira",
    texto: "A Wikipédia cita Raul Seixas entre os artistas influenciados por Crowley. Ano e obra específica não confirmados.",
    fonte: "Wikipédia pt — Aleister Crowley",
    url: "https://pt.wikipedia.org/wiki/Aleister_Crowley"
  },
  {
    titulo: "Influência de Crowley em Fernando Pessoa",
    texto: "A Wikipédia cita Fernando Pessoa entre os influenciados por Crowley. A Wikisource lusófona tem 'Hino a Pã', tradução de Fernando Pessoa de um texto de Crowley. Ano não confirmado.",
    fonte: "Wikipédia pt e Wikisource pt — Autor:Aleister Crowley",
    url: "https://pt.wikisource.org/wiki/Autor:Aleister_Crowley"
  }
];

/* Glossário: termos de Thelema e de Crowley, em português. */
const GLOSSARIO = [
  { termo: "Thelema", def: "Palavra grega para 'vontade'. Filosofia religiosa desenvolvida por Aleister Crowley no início do século XX.", fonte: "Wikipédia pt — Thelema" },
  { termo: "Lei de Thelema", def: "'Faze o que tu queres, há de ser o todo da Lei.' Também: 'O amor é a lei, amor sob vontade.'", fonte: "Wikipédia pt — Thelema" },
  { termo: "Liber AL vel Legis (O Livro da Lei)", def: "Escritura central de Thelema, ditada a Crowley em 1904. Tem três capítulos.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Aiwass", def: "Ser 'preter-humano' que, segundo Crowley, ditou o Livro da Lei. Crowley depois o identificou com o seu Sagrado Anjo Guardião.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Sagrado Anjo Guardião", def: "Divindade pessoal de cada indivíduo, na tradição de Crowley. Aiwass foi identificado com esse anjo.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Ankh-af-na-khonsu", def: "Sacerdote egípcio histórico ligado à Estela da Revelação. Crowley usou esse nome em alguns textos, inclusive no Comento.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Estela da Revelação", def: "Peça funerária egípcia com a figura de Hórus, citada no Livro da Lei. Crowley diz que ela confirmou a mensagem.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Nuit", def: "Deusa do céu noturno. Ditou o primeiro capítulo do Livro da Lei. Crowley a chama de 'Rainha do Espaço'.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Hadit", def: "O ponto central, 'complemento de Nuit'. Ditou o segundo capítulo do Livro da Lei.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Ra-Hoor-Khuit", def: "Terceiro capítulo do Livro da Lei: a 'Criança Coroada e Conquistadora'. Crowley o liga a Hórus.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Hórus / Æon de Hórus", def: "Crowley acreditava que o século XX iniciava o 'Æon de Hórus', uma nova era regida pelo Livro da Lei.", fonte: "Wikipédia pt — Thelema" },
  { termo: "Verdadeira Vontade", def: "O propósito próprio de cada pessoa, que o thelemita busca seguir.", fonte: "Wikipédia pt — Thelema" },
  { termo: "Thelemita", def: "Quem segue Thelema.", fonte: "Wikipédia pt — Thelema" },
  { termo: "Besta", def: "No primeiro capítulo, representa o arquétipo masculino na sua natureza mais instintiva.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Babalon / Mulher Escarlate", def: "Figura do primeiro capítulo, chamada de 'Prostituta Sagrada' e Mulher Escarlate.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Comento (Comentário)", def: "Comentário de Crowley de 1925, escrito na Tunísia. Adverte contra discutir o conteúdo do livro.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Comentário K e Comentário D", def: "Comentários de 1923. O K foi escrito em Cefalú e vai até o versículo 20 do capítulo I. O D (Djeridensis) é menor.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Três Dias da Escrita", def: "8, 9 e 10 de abril, quando o Livro da Lei foi escrito. Os thelemitas os celebram.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "O.T.O. (Ordo Templi Orientis)", def: "Organização que Crowley reformulou em 1925 como uma das principais do movimento thelêmico. Seu lema incluía 'Faça o que tu queres'.", fonte: "Wikipédia pt — Ordo Templi Orientis" },
  { termo: "A∴A∴ (Astrum Argentum)", def: "Organização fundada por Crowley. Ele é um dos fundadores.", fonte: "Wikipédia pt — Aleister Crowley" },
  { termo: "Aurora Dourada (Golden Dawn)", def: "Ordem hermética a que Crowley pertenceu antes de criar Thelema.", fonte: "Wikipédia pt — Aleister Crowley" },
  { termo: "Magick (com k)", def: "Grafia usada por Crowley para a magia ritual, para distinguir da mágica de palco.", fonte: "Wikipédia pt — Aleister Crowley (título de obra)" },
  { termo: "Cabala / Qabalah", def: "Tradição mística judaica que Crowley usou muito para interpretar o Livro da Lei.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Gematria", def: "Numerologia cabalística: letras viram números. Crowley a usou para interpretar o Livro da Lei.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Hexagrama Unicursal", def: "Símbolo importante de Thelema, equivalente à cruz ankh no Egito. Crowley o adotou.", fonte: "Wikipédia pt — Thelema" },
  { termo: "Abadia de Thelema", def: "Comunidade de Crowley em Cefalú, Sicília, onde escreveu o Comentário K em 1923.", fonte: "Wikipédia pt — Liber AL vel Legis" },
  { termo: "Liber", def: "'Livro' em latim. Crowley dava número a seus escritos com a palavra 'Liber'.", fonte: "Termo geral de estudo do ocultismo ocidental. Confirme a fonte antes de usar." }
];

/* Bibliografia e fontes. Nem todas foram abertas nesta pesquisa. */
const FONTES = [
  { titulo: "Wikipédia pt — Thelema", url: "https://pt.wikipedia.org/wiki/Thelema", tipo: "Artigo", status: "Aberto e conferido" },
  { titulo: "Wikipédia pt — Aleister Crowley", url: "https://pt.wikipedia.org/wiki/Aleister_Crowley", tipo: "Artigo", status: "Aberto e conferido" },
  { titulo: "Wikipédia pt — Liber AL vel Legis", url: "https://pt.wikipedia.org/wiki/Liber_AL_vel_Legis", tipo: "Artigo", status: "Aberto e conferido (seções do Livro, Comento e Publicações)" },
  { titulo: "Wikipédia pt — Ordo Templi Orientis", url: "https://pt.wikipedia.org/wiki/Ordo_Templi_Orientis", tipo: "Artigo", status: "Aberto e conferido" },
  { titulo: "Wikisource pt — Autor:Aleister Crowley", url: "https://pt.wikisource.org/wiki/Autor:Aleister_Crowley", tipo: "Biblioteca", status: "Aberto e conferido (Hino a Pã, tradução de Fernando Pessoa)" },
  { titulo: "Espaço Novo Éon (espaconovoaeon.com.br)", url: "http://www.espaconovoaeon.com.br/", tipo: "Site brasileiro", status: "Citado pela Wikipédia. NÃO conferido agora: a Wikipédia marca os links como inativos desde 2019." },
  { titulo: "Loja Quetzalcoatl / O.T.O. — O Livro da Lei em português (cópia arquivada em 2010)", url: "https://web.archive.org/web/20100301224924/http://www.quetzalcoatl-oto.org/site/?page_id=32", tipo: "Texto em português", status: "ABERTO e conferido. Capítulo I: 66 versículos; Capítulo II: 79; Capítulo III: 75. Inclui o Comento. Não copiado para este projeto; use o link." },
  { titulo: "O.T.O. Brasil — Oásis Quetzalcoatl (site atual)", url: "https://quetzalcoatl-oto.org/", tipo: "Site oficial", status: "Respondeu com HTTP 200 nesta pesquisa. Conteúdo não lido em detalhe." },
  { titulo: "Ordem A∴A∴ — PDFs (ordoaa.com.br)", url: "http://www.ordoaa.com.br/", tipo: "Biblioteca de PDFs", status: "NÃO acessível nesta pesquisa (erro de DNS). Verifique antes de usar." }
];

/* Livros em português citados pela Wikipédia. */
const LIVROS_PT = [
  "O Equinócio dos Deuses — Marcelo Ramos Motta (1976), publicação particular.",
  "Os Livros de Thelema — Ed. Madras (1997), ISBN 85-7374-017-5.",
  "Os Livros Sagrados de Thelema — 1998, ISBN 85-86453-09-9 (Madras segundo a Wikipédia; Anúbis segundo o Open Library).",
  "Liber AL vel Legis — O Livro da Lei — Loja Quetzalcoatl / O.T.O. (2004), edição limitada comemorativa.",
  "O Livro da Lei — Liber Al Vel Legis — Ed. Chave (2017), tradução de Marina Della Valle, ISBN 8595710171."
];
