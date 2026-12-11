/* Personagens de Thelema citados nas fontes verificadas do projeto.
   Só entram figuras públicas: autores, líderes de ordens e figuras históricas.
   Nomes de iniciação (motes) aparecem como citados nas fontes.
   Cada item traz a fonte. Quando a fonte é uma parte do conflito, isso está marcado. */

const PERSONAGENS = [
  {
    nome: "Aleister Crowley",
    papel: "Fundador de Thelema; autor do Liber AL vel Legis (O Livro da Lei)",
    datas: "1875–1947",
    resumo: "Nasceu em Royal Leamington Spa (Inglaterra). Recebeu o Livro da Lei no Cairo em abril de 1904. Fundou a A∴A∴ com George Cecil Jones em 1907. Liderou a O.T.O. a partir de 1925.",
    fonte: "pt.wikipedia.org — Aleister Crowley (Conferido); en.wikipedia.org — A∴A∴ (Conferido)"
  },
  {
    nome: "Karl Germer (Frater Saturnus)",
    papel: "Sucessor de Crowley na O.T.O. nos EUA; membro antigo da A∴A∴",
    datas: "†1962",
    resumo: "Crowley o indicou como sucessor na O.T.O. em carta de 1942 e no testamento de 1947. Morreu em 1962 sem nomear sucessor.",
    fonte: "olhodosoloto.org — Sucessão Após Crowley (Conferido); en.wikipedia.org — A∴A∴ (Conferido)"
  },
  {
    nome: "Theodor Reuss",
    papel: "Chefe da O.T.O. antes de Crowley",
    datas: "†1923",
    resumo: "Liderou a O.T.O. de 1905 a 1923. Iniciou Crowley na O.T.O. no início dos anos 1910. Crowley foi eleito chefe em 1925.",
    fonte: "en.wikipedia.org — Ordo Templi Orientis (Conferido)"
  },
  {
    nome: "Carl Kellner",
    papel: "Fundador da O.T.O.",
    datas: "†1905",
    resumo: "Industrial austríaco. Segundo a Wikipédia (en), fundou a O.T.O., ligada à maçonaria, no fim do século XIX.",
    fonte: "en.wikipedia.org — Ordo Templi Orientis (Conferido)"
  },
  {
    nome: "Marcelo Ramos Motta (Frater Parzival XI°)",
    papel: "Escritor brasileiro de Thelema; membro da A∴A∴ no Brasil",
    datas: "1931–1987",
    resumo: "Publicou 'Chamando os Filhos do Sol' (1962), descrito como o primeiro texto thelêmico publicado no Brasil. Perdeu ação nos EUA pelos direitos de Crowley (decisão final de 1985). Fundou a Society O.T.O. Segundo Richard Kaczynski, Perdurabo (edição revisada, PDF local, págs. 805–807), Germer o admitiu na O.T.O. e na A∴A∴ e os dois publicaram o Liber Aleph (1961). Depois da morte de Germer, Motta se proclamou O.H.O.; a Society O.T.O. caiu para quatro membros em 1984. DIVERGÊNCIA: a versão de Marcelo A.C. Santos (parte do conflito) diz que Motta nunca teve iniciação regular na O.T.O. Registrar as duas.",
    fonte: "en.wikipedia.org — Marcelo Ramos Motta (Conferido); Richard Kaczynski, Perdurabo, edição revisada (conferido nas págs. 805–807 do PDF local); parareligion.ch — santos.htm (versão de uma das partes)"
  },
  {
    nome: "Christopher Hyatt",
    papel: "Psicólogo, escritor e ocultista; fundador da Thelemic Order of the Golden Dawn",
    datas: "1943–2008",
    resumo: "Fundou a New Falcon Publications em 1980. Foi iniciado na O.T.O. em 1987. Fundou a Thelemic Order of the Golden Dawn em 1990, com David Cherubim.",
    fonte: "en.wikipedia.org — Christopher Hyatt (Conferido)"
  },
  {
    nome: "Wilfred Talbot Smith",
    papel: "Fundador da Agape Lodge (Califórnia)",
    datas: "não confirmado nas fontes lidas",
    resumo: "Fundou a Agape Lodge em Hollywood em 1935. Saiu da O.T.O. depois de conflito com Germer. A Wikipédia (en) cita alegações contra ele, não confirmadas.",
    fonte: "en.wikipedia.org — Agape Lodge (Conferido; alegações marcadas como não verificadas)"
  },
  {
    nome: "Jack Parsons (John Whiteside Parsons)",
    papel: "Engenheiro de foguetes e líder da Agape Lodge em 1942",
    datas: "não confirmado nas fontes lidas",
    resumo: "Assumiu a liderança da Agape Lodge em 1942. Esteve no centro do caso com L. Ron Hubbard e Sara Northrup em 1946, que terminou em processo judicial.",
    fonte: "en.wikipedia.org — Agape Lodge (Conferido; citando Pendle 2005)"
  },
  {
    nome: "Grady McMurtry (Hymenaeus Alfa)",
    papel: "Reorganizou a O.T.O. nos EUA a partir de 1969",
    datas: "†1985",
    resumo: "Recebeu carta de autorização de emergência de Crowley em 1946. Assumiu a O.T.O. em 1969. Incorporou a organização na Califórnia em 1979.",
    fonte: "olhodosoloto.org — Sucessão Após Crowley (Conferido); en.wikipedia.org — Ordo Templi Orientis (Conferido)"
  },
  {
    nome: "William Breeze (Hymenaeus Beta)",
    papel: "Chefe da O.T.O. (Outer Head) desde 2014 (de jure)",
    datas: "—",
    resumo: "Eleito Caliph em 1985. Em 14/10/2014, cinco Grão-Mestres Nacionais o elegeram 'de jure' Outer Head.",
    fonte: "en.wikipedia.org — Ordo Templi Orientis (Conferido)"
  },
  {
    nome: "Kenneth Grant",
    papel: "Escritor; criador da Typhonian Order",
    datas: "1924–2011 (segundo a Wikipédia en)",
    resumo: "Expulso da O.T.O. por Germer em 1955. Fundou depois a Typhonian O.T.O., que virou Typhonian Order.",
    fonte: "en.wikipedia.org — Typhonian Order (Conferido)"
  },
  {
    nome: "Raul Seixas",
    papel: "Músico brasileiro citado como influenciado por Crowley",
    datas: "—",
    resumo: "A Wikipédia (pt e en) o cita entre os artistas influenciados por Crowley. O texto de Carlos Raposo cita as músicas 'A Lei' e 'Sociedade Alternativa'. Não há confirmação independente da obra.",
    fonte: "pt.wikipedia.org — Aleister Crowley (Conferido, por citação); geocities.ws — cultodassombras.htm (Conferido, texto de Carlos Raposo)"
  },
  {
    nome: "Fernando Pessoa",
    papel: "Poeta português; traduziu 'Hino a Pã' de Crowley",
    datas: "1888–1935",
    resumo: "Trocou correspondência com Crowley e o encontrou em Lisboa em 1930, segundo a Wikipédia pt. A Wikisource pt tem 'Hino a Pã', tradução de Pessoa.",
    fonte: "pt.wikipedia.org — Aleister Crowley (Conferido); pt.wikisource.org — Autor:Aleister Crowley (Conferido)"
  },
  {
    nome: "Carlos Raposo (Pan / Ommini Zelator / A.K. / Sorath)",
    papel: "Escritor brasileiro; publicou a revista Safira Estrela (vol. 0, 1995)",
    datas: "—",
    resumo: "Autor de textos sobre O.T.O. e Thelema no blog Scribatus e no site Geocities.ws. Participou da disputa do 'Califado' no Brasil (1993–1997). Fonte parcial: quem reproduz suas cartas é um dos personagens do conflito.",
    fonte: "scribatus.wordpress.com (Conferido); geocities.ws — cultodassombras.htm (Conferido); parareligion.ch — santos.htm (Conferido; versão de uma das partes)"
  },
  {
    nome: "Euclydes Lacerda de Almeida (Frater Aster)",
    papel: "Fundador da Sociedade Novo Aeon no Brasil (1975, segundo texto da parte Santos)",
    datas: "†2010",
    resumo: "Citado como 'maior autoridade de Thelema no Brasil' pela secretária do 'Califado'. Saiu da O.T.O. em 1996. A página parareligion.ch reúne documentos dele de 1966 a 1997.",
    fonte: "parareligion.ch — santos.htm (Conferido; versão de uma das partes); parareligion.ch — lacerda.html (citado)"
  },
  {
    nome: "Marisol Seabra (Shaitara)",
    papel: "Representante brasileira do 'Califado' citada por Santos",
    datas: "—",
    resumo: "Participou da Sociedade Novo Aeon antes da cisão. Assumiu o Oásis Sol no Sul em 1998, segundo a parte Santos.",
    fonte: "parareligion.ch — santos.htm (Conferido; versão de uma das partes)"
  },
  {
    nome: "Marcelo A.C. Santos (Iskuros Australis)",
    papel: "Fundador do Acampamento Sol no Sul (Rio de Janeiro, 1996)",
    datas: "—",
    resumo: "Autor da história 'A Verdadeira História do Califado no Brasil', com cartas e documentos. É personagem direto do conflito.",
    fonte: "parareligion.ch — santos.htm (Conferido; versão de uma das partes)"
  },
  {
    nome: "Marcos Torrigo (Piarus)",
    papel: "Representante do Acampamento Sol no Sul em São Paulo; criador da editora Anúbis",
    datas: "—",
    resumo: "Citado na disputa do 'Califado' no Brasil. Segundo o texto de Santos, foi designado representante do acampamento em São Paulo em 1996, e criou a editora Anúbis para publicar títulos de Crowley.",
    fonte: "parareligion.ch — santos.htm (Conferido; versão de uma das partes)"
  },
  
  {
    nome: "Lon Milo DuQuette",
    papel: "Escritor; iniciou Christopher Hyatt na O.T.O.; esteve em 1995 no Brasil",
    datas: "—",
    resumo: "Citado como iniciador de Hyatt em 1987. Citado na visita de 1995 ao Brasil (Glenn Alcorn, Kip Coddington), segundo a parte Santos.",
    fonte: "en.wikipedia.org — Christopher Hyatt (Conferido); parareligion.ch — santos.htm (Conferido; versão de uma das partes)"
  },
  {
    nome: "Israel Regardie",
    papel: "Secretário de Crowley e autor de sistemas de magia",
    datas: "—",
    resumo: "Uniu-se a Crowley em Paris em 1928 e tornou-se seu secretário, segundo a cronologia de Crowley publicada em português. Citado como ligado à linhagem de Gerald Suster.",
    fonte: "geocities.ws — cultodassombras.htm (cronologia, Conferido); en.wikipedia.org — A∴A∴ (Conferido, por citação)"
  },
  {
    nome: "Helena Parsons Smith",
    papel: "Esposa de Jack Parsons e depois de Wilfred Talbot Smith",
    datas: "†2003 (segundo a Wikipédia en)",
    resumo: "Membro da Agape Lodge. Esteve no centro das disputas da loja nos anos 1940.",
    fonte: "en.wikipedia.org — Agape Lodge (Conferido; citando Starr 2003 e Pendle 2005)"
  },
  {
    nome: "Marjorie Cameron (Marjorie Cameron Parsons Kimmel)",
    papel: "Artista (desenho e pintura) ligada ao grupo de Jack Parsons na Califórnia",
    datas: "1922–1995",
    resumo: "Nasceu em 22/04/1922, em Belle Plaine (Iowa). Serviu na Marinha na unidade fotográfica e foi para Pasadena depois da guerra. Conheceu Parsons em 1946 (Kaczynski, pág. 782): ele a viu como a manifestação de Babalon que tinha invocado nos rituais. Segundo a Wikipédia (en), atuou como sua 'Scarlet Woman' nos rituais de 1946. Essa parte vem da Wikipédia, não foi conferida no Kaczynski.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada (págs. 782–783 do PDF local, conferido); en.wikipedia.org — Agape Lodge (Conferido, citando Carter 2004 e Pendle 2005)"
  }
];
