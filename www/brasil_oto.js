/* História da O.T.O. no Brasil (1995–2019), segundo o texto do Olho do Sol
   ("A O.T.O. no Brasil", olhodosoloto.org, conferido em 02/11/2026).
   É uma versão contada pela própria O.T.O. Brasil. As datas e nomes vêm do texto;
   as brigas são descritas como elas aparecem no texto, sem confirmação independente. */

const BRASIL_OTO_LINHA = [
  { ano: "1993", titulo: "Sociedade Novo Aeon e Loja Thelema", texto: "No Rio de Janeiro, a Sociedade Novo Aeon (Frater Aster) tem a Loja Therion (Sorath) e a Loja Thelema (Q.V.I.F.). Há conflito entre Q.V.I.F. e Aster, e o grupo de Babalon e Sorath se afasta." },
  { ano: "1995-12", titulo: "Chegada da O.T.O. ao Brasil", texto: "Uma comitiva de três membros da O.T.O. chega em 08/12/1995. Em 14 e 16/12, faz as primeiras iniciações (Minerval e Grau I). Em 17/12, batismos e confirmações da E.G.C. Segundo o texto, a O.T.O. nunca tinha estado oficialmente no Brasil antes de 1995." },
  { ano: "1996", titulo: "Acampamento Sol no Sul e Therion (SP)", texto: "Em 16/05/1996 é estabelecido o Acampamento Sol no Sul (Rio). Em 23/11/1996 nasce o Acampamento Therion (SP), liderado por Piarus." },
  { ano: "1996-10", titulo: "Aster pede desligamento", texto: "Frater Aster pede desligamento da Ordem em outubro de 1996, depois que o pedido do grau IX foi recusado." },
  { ano: "1997", titulo: "Crise no Sol no Sul", texto: "Divergências entre Iskuros Australis (Mestre do Acampamento) e Sorath e Babalon, que deixam os cargos em janeiro de 1997 e o Acampamento em abril. Em julho, Babalon cogita se desligar. Em novembro, Frater Orpheus vem ao Brasil como Grande Inquisidor Geral para mediar. A O.T.O. continua operando." },
  { ano: "1998-11-07", titulo: "Oásis Sol no Sul", texto: "Babalon assume a Maestria do Corpo Local, que passa de Acampamento a Oásis Sol no Sul. Iskuros Australis pede desligamento." },
  { ano: "1999", titulo: "Acampamento Laylah (SP)", texto: "Nasce em São Paulo o Acampamento Laylah, quase ao mesmo tempo do fim do Therion. Piarus e Iskuros tentam levar o Therion para a 'O.T.O. Foundation', dissidência inglesa." },
  { ano: "2000", titulo: "Oásis Quetzalcoatl (RJ)", texto: "Substitui o Sol no Sul. Nasce no Rio o Oásis Quetzalcoatl. Também em 2000, o Acampamento Aldebaran nasce no DF (fecha em 2003)." },
  { ano: "2001", titulo: "I ENOTO (Paraty)", texto: "Primeiro Encontro Nacional da O.T.O. no Brasil (ENOTO), em Paraty (RJ), com cerca de 30 irmãos de todo o país." },
  { ano: "2004", titulo: "Laylah fecha", texto: "O Acampamento Laylah fecha as portas em 2004, por incompatibilidades administrativas." },
  { ano: "2008", titulo: "Oásis vira Loja", texto: "O Oásis Quetzalcoatl se torna Loja (ano de maturidade). Templo alugado é abolido e as reuniões passam para casas de membros." },
  { ano: "2010", titulo: "II ENOTO (Queimados, RJ)", texto: "Segundo ENOTO, sobre E.G.C., em Queimados (RJ), de 13 a 15/11/2010." },
  { ano: "2010", titulo: "Revista Estrela Rubi", texto: "A Loja Quetzalcoatl lança a revista digital Estrela Rubi, publicada até 2013. A edição de estreia traz entrevista com Soror Babalon." },
  { ano: "2012-01-02", titulo: "Babalon vira Representante do Frater Superior", texto: "Babalon deixa a Maestria da Loja e assume a representação nacional do Frater Superior. Frater Apollôn Hekatos assume a Loja." },
  { ano: "2019", titulo: "III ENOTO (SANA, MG)", texto: "Terceiro Encontro Nacional, sob coordenação do Oásis Quetzalcoatl, com tema Ancestralidade." },
  { ano: "2019", titulo: "Acampamento Olho do Sol (Curitiba, PR)", texto: "Nasce o Acampamento Olho do Sol, sob liderança de Frater Kodama. Atende o Sul do Brasil." },
  { ano: "2024 (texto)", titulo: "Presença nacional hoje", texto: "Segundo o texto do Olho do Sol: Oásis Quetzalcoatl (RJ, Mestre Frater Hrw); Acampamento Sub Lege Libertas (SP, Mestre Frater Baphomet 888); Acampamento Olho do Sol (PR, Mestre Frater Kodama)." }
];

const BRASIL_BRIGAS = [
  {
    titulo: "Sociedade Novo Aeon × Loja Thelema (1993)",
    texto: "Q.V.I.F. vê os encontros de estudo de Babalon e Sorath como grupo dissidente e pressiona Aster a expulsá-los. Aster se recusa. Q.V.I.F. rompe com Aster e a Loja Thelema deixa a SNA.",
    fonte: "Olho do Sol — A O.T.O. no Brasil",
    status: "Versão de uma das partes (texto do Olho do Sol)"
  },
  {
    titulo: "Aster e o grau IX (1995–1996)",
    texto: "Aster pede o IX grau logo após a primeira iniciação e diz que Motta já lhe 'explicara' o Segredo. O pedido é recusado e Aster deixa a O.T.O. em outubro de 1996.",
    fonte: "Olho do Sol — A O.T.O. no Brasil",
    status: "Versão de uma das partes"
  },
  {
    titulo: "Iskuros Australis × Sorath/Babalon (1996–1998)",
    texto: "Brigas sobre a política do Acampamento (fechado ou aberto a iniciações), sobre a gestão de Iskuros e sobre a tensão pessoal entre os dois. Babalon e Sorath deixam os cargos. Iskuros pede desligamento em 1998.",
    fonte: "Olho do Sol — A O.T.O. no Brasil",
    status: "Versão de uma das partes"
  },
  {
    titulo: "O.T.O. Foundation (1999)",
    texto: "Piarus e Iskuros tentam tirar o Acampamento Therion da O.T.O. e colocá-lo sob a 'O.T.O. Foundation', dissidência sediada na Inglaterra. Piarus é desligado.",
    fonte: "Olho do Sol — A O.T.O. no Brasil",
    status: "Versão de uma das partes"
  },
  {
    titulo: "Ataques na internet (2000–2002)",
    texto: "Após a crise, ex-membros atacam a O.T.O. em listas públicas. Babalon recebe e-mails e telefonemas ameaçadores. A orientação passa a ser de não responder. Aster prometeu não atacar a O.T.O., mas, segundo o texto, textos com o estilo dele aparecem na internet e ele acaba assinando alguns. Babalon rompe com ele.",
    fonte: "Olho do Sol — A O.T.O. no Brasil",
    status: "Versão de uma das partes"
  },
  {
    titulo: "Caso Hathor e Lux Ferre (data não indicada no texto)",
    texto: "Hathor, Tesoureira do Oásis, teria se ligado a um grupo de Iskuros e planejava levar o Oásis para ele. Babalon se afasta. Lux Ferre, Mestre delegado, declara a O.T.O. 'fechada para iniciações' e tenta uma aliança com a Fraternitas Lucis. Babalon retorna e Lux Ferre é desligado.",
    fonte: "Olho do Sol — A O.T.O. no Brasil",
    status: "Versão de uma das partes"
  },
  {
    titulo: "Motta e a O.T.O. (contexto)",
    texto: "O texto diz que Motta assinava como membro da Ordem e formou a 'Society Ordo Templi Orientis', mas nunca foi iniciado na O.T.O. Sua relação era com Karl Germer, pela A∴A∴. Segundo o texto, a desinformação espalhada por Motta gerou grupos com o nome O.T.O. sem autorização.",
    fonte: "Olho do Sol — A O.T.O. no Brasil; en.wikipedia.org — Marcelo Ramos Motta",
    status: "Versão da O.T.O. Brasil; a Wikipédia confirma a formação da Society O.T.O."
  }
];
