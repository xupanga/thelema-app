// Glossário de termos de Thelema extraído dos textos de Aleister Crowley.
// Os trechos são literais (em inglês, como no original) e as páginas correspondem
// aos marcadores "=== PAGINA N ===" dos arquivos em fontes/.
const GLOSSARIO_TEXTOS = [
  {
    termo: "Magick Wand",
    fonte_livro: "Book Four",
    pagina: 68,
    trecho: "The Magick Wand is thus the principal weapon of the Magus",
    observacao: "Bastão; no texto, é o instrumento da Vontade Mágica (ver também 'Magical Will', p. 68)."
  },
  {
    termo: "Magick Cup",
    fonte_livro: "Book Four",
    pagina: 91,
    trecho: "AS the Magick Wand is the Will, the Wisdom, the Word of the Magician, so is the Magick Cup his Understanding.",
    observacao: "Cálice; no OCR a palavra 'Understanding' está quebrada em 'Under-' / 'standing'."
  },
  {
    termo: "Magick Sword",
    fonte_livro: "Book Four",
    pagina: 121,
    trecho: "The Magick Sword is the analytical faculty",
    observacao: "Espada; o texto continua 'directed against...' (trecho cortado no original)."
  },
  {
    termo: "Magick Pantacle",
    fonte_livro: "Book Four",
    pagina: 145,
    trecho: "AS the Magick Cup is the heavenly food of the Magus, so is the Magick Pantacle his earthly food.",
    observacao: "Pantáculo; no capítulo IX, 'THE PANTACLE'."
  },
  {
    termo: "Magical Bell",
    fonte_livro: "Book Four",
    pagina: 183,
    trecho: "This Bell summons and alarms",
    observacao: "Sino; o texto acrescenta que também é o sino que soa na elevação (Host) e o 'Astral Bell' do Mago."
  },
  {
    termo: "Magical Lamp",
    fonte_livro: "Book Four",
    pagina: 161,
    trecho: "This Lamp is the light of the pure soul",
    observacao: "Lâmpada; no texto, 'This Lamp hangeth above the Altar'. Ver também 'A Magical Lamp that shall burn without wick or oil' (p. 161)."
  },
  {
    termo: "Book of Spells",
    fonte_livro: "Book Four",
    pagina: 177,
    trecho: "THE Book of Spells or of Conjurations is the Record of every thought, word, and deed of the Magician",
    observacao: "Livro de Feitiços ou de Conjurações (capítulo XIII, 'THE BOOK')."
  },
  {
    termo: "Holy Guardian Angel",
    fonte_livro: "Book Four",
    pagina: 68,
    trecho: "In one, the best, system of Magick, the Absolute is called the Crown, God is called the Father, the Pure Soul is called the Mother, the Holy Guardian Angel is called the Son",
    observacao: "Nota de rodapé do texto; o trecho é a parte da nota que define o Santo Anjo Guardião como o 'Filho'."
  },
  {
    termo: "Magical Will",
    fonte_livro: "Book Four",
    pagina: 68,
    trecho: "This Magical Will is the wand in your hand by which the GreatWork is accomplished",
    observacao: "A Vontade Mágica. 'GreatWork' está grafado assim no OCR."
  },
  {
    termo: "Abrahadabra",
    fonte_livro: "Book of Thoth",
    pagina: 56,
    trecho: "ABRAHADABRA, the cypher of the Great Work.",
    observacao: "Nota de rodapé ao número 418 (Liber AL); o texto remete a The Equinox of the Gods, p. 138."
  },
  {
    termo: "Nuit",
    fonte_livro: "Book of Thoth",
    pagina: 22,
    trecho: "The Star represents Nuit, the starry heavens.",
    observacao: "Nuit é a deusa do céu estrelado; o texto cita AL 1.22: 'I am Infinite Space, and the Infinite Stars thereof.'"
  },
  {
    termo: "Hadit",
    fonte_livro: "Book of Thoth",
    pagina: 85,
    trecho: "her mate is Hadit, the ubiquitous point-of-view, the only philosophically tenable conception of Reality",
    observacao: "Hadit é o par de Nuit (no texto, representado como um globo de fogo). No original, 'point-of-' e 'view' estão em linhas separadas."
  },
  {
    termo: "Babalon",
    fonte_livro: "Book of Thoth",
    pagina: 80,
    trecho: "For Babalon is yet a further materialization of the original idea of Nuith; she is the Scarlet Woman, the sacred Harlot who is the lady of Atu XI.",
    observacao: "Babalon; o texto diz que ela é 'a further materialization' de Nuith."
  },
  {
    termo: "Aeon",
    fonte_livro: "Book of Thoth",
    pagina: 15,
    trecho: "for all that is known about the next Aeon, due in 2,000 years' time, is that its symbol is the double-wanded one.",
    observacao: "Éon (era) astrológico; no texto, a Era de Osíris, a de Ísis e a Nova Era (Aeon of Horus)."
  },
  {
    termo: "Aeon of Horus",
    fonte_livro: "Book of Thoth",
    pagina: 52,
    trecho: "It is the aeon of Horus, of the Child.",
    observacao: "A Era de Hórus, da Criança; ligada à Nova Era."
  },
  {
    termo: "True Will",
    fonte_livro: "Book of Thoth",
    pagina: 113,
    trecho: "whereas True Will should spring, a fountain of Light, from within, and flow unchecked",
    observacao: "A Verdadeira Vontade; o texto a contrapõe à vontade julgada 'de fora'."
  },
  {
    termo: "Thelema",
    fonte_livro: "Book of Thoth",
    pagina: 54,
    trecho: "Thelema, which is the Word of the Law.",
    observacao: "Palavra da Lei (ver Liber AL, cap. I, verso 39)."
  },
  {
    termo: "Scarlet Woman",
    fonte_livro: "Book of Thoth",
    pagina: 66,
    trecho: "in his woman called the Scarlet Woman all power is given",
    observacao: "Mulher Escarlate; citação de Liber AL no texto."
  },
  {
    termo: "Tarot",
    fonte_livro: "Book of Thoth",
    pagina: 5,
    trecho: "THE TAROT is a pack of seventy-eight cards. There are four suits, as in modern playing cards",
    observacao: "Definição básica do Tarô segundo o livro."
  },
  {
    termo: "Atu",
    fonte_livro: "Book of Thoth",
    pagina: 15,
    trecho: "The Tarot trumps are twenty-two in number; they represent the elements between the Sephiroth",
    observacao: "Atu (Trumps) = os 22 Arcanos Maiores; o título da seção é 'THE TWENTY-TWO KEYS, ATU, OR TRUMPS OF THE TAROT' (p. 14)."
  },
  {
    termo: "Sephiroth",
    fonte_livro: "Book of Thoth",
    pagina: 11,
    trecho: "In the Qabalah, they are called \"Sephiroth\", which means \"Numbers\".",
    observacao: "Os dez números (Sephiroth) da Qabalah."
  },
  {
    termo: "Qabalah",
    fonte_livro: "Book of Thoth",
    pagina: 271,
    trecho: "The Holy Qabalah is a system of classifying the Beings, By-comings, Thoughts, Monads",
    observacao: "Qabalah Sagrada; o trecho é cortado no original, que continua na mesma frase."
  },
  {
    termo: "Pentagram",
    fonte_livro: "Book Four",
    pagina: 168,
    trecho: "Ordinarily, pentagrams represent the microcosm, hexagrams the",
    observacao: "Pentagrama; o texto continua 'macrocosm' na linha seguinte (trecho cortado no original)."
  },
  {
    termo: "Ankh",
    fonte_livro: "Book Four",
    pagina: 207,
    trecho: "Ankh. The Symbol of \" Life.\" A form of the Rosy Cross.",
    observacao: "Verbete do glossário do livro. O OCR tem lixo após a frase, que foi omitido."
  },
  {
    termo: "Apophis",
    fonte_livro: "Book Four",
    pagina: 207,
    trecho: "Apophis. The Serpent-God who slew Osiris.",
    observacao: "Verbete do glossário do livro."
  },
  {
    termo: "Adeptus Minor",
    fonte_livro: "Book Four",
    pagina: 207,
    trecho: "Adeptus Minor. A grade of adeptship",
    observacao: "Verbete do glossário do livro; o texto termina com referência a Equinox III (OCR)."
  },
  {
    termo: "Mantrayoga",
    fonte_livro: "Book Four",
    pagina: 209,
    trecho: "Mantrayoga. A practice to attain union with God by repetition of a sacred",
    observacao: "Verbete do glossário; a frase continua na linha seguinte (trecho cortado)."
  },
  {
    termo: "Crowned and Conquering Child",
    fonte_livro: "Book of Thoth",
    pagina: 114,
    trecho: "the Crowned and Conquering Child whose name is Force and Fire",
    observacao: "A Criança Coroada e Conquistadora (Hórus), em uma invocação do texto."
  }
];
