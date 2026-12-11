// Linha do tempo de Thelema, com base em Richard Kaczynski, "Perdurabo" (edição revisada).
// Cada evento tem data literal conforme o livro e a página do PDF local (marcador "=== PAGINA N ===").
const EVENTOS_KACZYNSKI = [
  {
    ano: 1875,
    data: "On Tuesday, October 12, 1875",
    brasil: false,
    titulo: "Nascimento de Edward Alexander Crowley",
    texto: "Emily Crowley dá à luz um filho em 12 de outubro de 1875. O menino recebe o nome Edward Alexander e só adotaria o nome Aleister na vida adulta.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 34 do PDF local",
    url: ""
  },
  {
    ano: 1898,
    data: "On Friday, November 18, 1898",
    brasil: false,
    titulo: "Entrada no santuário da Golden Dawn",
    texto: "Crowley é recebido no santuário secreto da Ordem da Aurora Dourada e renasce como Frater Perdurabo.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 17 do PDF local",
    url: ""
  },
  {
    ano: 1904,
    data: "On April 7",
    brasil: false,
    titulo: "Rose entra em transe e dá instruções ao marido",
    texto: "Em Cairo, Rose Crowley entra em transe em 7 de abril e instrui o marido a escrever, por três dias, no horário de meio-dia à uma da tarde. Essa sequência leva à ditação de O Livro da Lei. O ano de 1904 aparece na pág. 368.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 194 do PDF local (ano confirmado na pág. 368)",
    url: ""
  },
  {
    ano: 1904,
    data: "1904 (Cairo)",
    brasil: false,
    titulo: "O Livro da Lei é recebido em Cairo",
    texto: "Crowley recebe O Livro da Lei em Cairo em 1904. O texto diz que o livro foi ditado em três dias e três horas e registrado em capítulos.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 197 e pág. 368 do PDF local",
    url: ""
  },
  {
    ano: 1909,
    data: "the spring equinox of 1909—March 20",
    brasil: false,
    titulo: "Primeiro número de The Equinox",
    texto: "Crowley lança a revista The Equinox, órgão oficial da sua ordem, no equinócio da primavera de 1909, em 20 de março.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 275 do PDF local",
    url: ""
  },
  {
    ano: 1909,
    data: "in the first months of 1909",
    brasil: false,
    titulo: "A∴A∴ começa a atuar",
    texto: "A ordem conhecida como A∴A∴ (Argenteum Astrum, ou Estrela de Prata) passa a funcionar nos primeiros meses de 1909.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 274 do PDF local",
    url: ""
  },
  {
    ano: 1912,
    data: "Crowley's charter from Reuss is dated April 21, 1912",
    brasil: false,
    titulo: "Carta de Reuss a Crowley",
    texto: "Theodor Reuss emite a carta que dá a Crowley a administração da O.T.O. no Reino Unido, com o grau X°. A seção britânica (MMM) é fundada depois.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 377–378 do PDF local",
    url: ""
  },
  {
    ano: 1913,
    data: "On February 15, 1913",
    brasil: false,
    titulo: "Constituição da MMM assinada",
    texto: "Crowley aprova e assina a constituição da Mysteria Mystica Maxima (MMM), a seção britânica da O.T.O.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 378 do PDF local",
    url: ""
  },
  {
    ano: 1917,
    data: "On January 22, 1917",
    brasil: false,
    titulo: "Reuss divulga constituição revisada da O.T.O.",
    texto: "Reuss publica uma constituição revisada da O.T.O. e um manifesto para uma Grande Loja Anacional, com sede no Monte Verità, na Suíça.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 459 do PDF local",
    url: ""
  },
  {
    ano: 1920,
    data: "arriving on November 21, 1920",
    brasil: false,
    titulo: "Russell chega à Abadia de Thelema, na Sicília",
    texto: "C. F. Russell, vindo de Detroit, chega à Abadia de Thelema, na Sicília, em 21 de novembro de 1920, para se juntar a Crowley.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 515 do PDF local",
    url: ""
  },
  {
    ano: 1923,
    data: "1923",
    brasil: false,
    titulo: "Itália expulsa Crowley",
    texto: "Segundo o livro, em 1923 a Itália expulsa Crowley da Abadia de Thelema.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 601 do PDF local",
    url: ""
  },
  {
    ano: 1923,
    data: "had died in 1923",
    brasil: false,
    titulo: "Morte de Theodor Reuss",
    texto: "Reuss, o Outer Head of the Order, morre em 1923. Crowley afirma depois ter sido designado seu sucessor.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 614 do PDF local",
    url: ""
  },
  {
    ano: 1925,
    data: "June 1925",
    brasil: false,
    titulo: "Novo encontro de thelemitas",
    texto: "Os thelemitas se reúnem novamente em junho de 1925.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 613 do PDF local",
    url: ""
  },
  {
    ano: 1926,
    data: "On January 10, 1926",
    brasil: false,
    titulo: "Germer visita a antiga Abadia",
    texto: "Karl Germer e Maria visitam a antiga Abadia de Thelema, que já estava vazia e dilapidada, a 'empty shell that was once the stronghold of Thelema'.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 619 do PDF local",
    url: ""
  },
  {
    ano: 1947,
    data: "On Monday, December 1, 1947, at 11 a.m.",
    brasil: false,
    titulo: "Morte de Aleister Crowley",
    texto: "Crowley morre às 11h de 1º de dezembro de 1947, de degeneração miocárdica e bronquite crônica.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 797 do PDF local",
    url: ""
  },
  {
    ano: 1955,
    data: "1955",
    brasil: false,
    titulo: "Kenneth Grant é expulso da O.T.O.",
    texto: "Kenneth Grant é expulso da O.T.O. em 1955. Mais tarde, ele passa a se chamar OHO.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 806 do PDF local",
    url: ""
  },
  {
    ano: 1961,
    data: "Liber Aleph (1961)",
    brasil: true,
    titulo: "Liber Aleph publicado por Germer e Marcelo Motta",
    texto: "Karl Germer e o brasileiro Marcelo Ramos Motta publicam juntos Liber Aleph, de Crowley, em edição tipografada.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 805 do PDF local",
    url: ""
  },
  {
    ano: 1962,
    data: "shortly thereafter in 1962",
    brasil: false,
    titulo: "Morte de Karl Germer",
    texto: "Germer morre em 1962, sem nomear um sucessor. A O.T.O. fica sem liderança.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 805 do PDF local",
    url: ""
  },
  {
    ano: 1984,
    data: "by 1984",
    brasil: true,
    titulo: "Organização de Motta reduzida a quatro membros",
    texto: "Até 1984, a organização de Marcelo Motta, a Society Ordo Templi Orientis, reduz-se a quatro membros.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 807 do PDF local",
    url: ""
  },
  {
    ano: 1985,
    data: "A 1985 lawsuit",
    brasil: true,
    titulo: "Processo de 1985 entre McMurtry e Motta",
    texto: "Um processo de 1985 entre McMurtry e Motta reconhece a O.T.O. chefiada por McMurtry como dona dos direitos sobre as obras de Crowley.",
    fonte: "Richard Kaczynski, Perdurabo, edição revisada, pág. 807 do PDF local",
    url: ""
  }
];
