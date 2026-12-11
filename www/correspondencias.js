/* Correspondências do Tarot de Thoth e do 777, para o Leitor de Tarot e a Tabela 777 simplificada.
   Fatos (nomes, letras, caminhos, signos, decanatos, títulos das cartas) seguem o sistema da Golden Dawn usado por
   Crowley em "777" (1909) e "The Book of Thoth" (1944), com as trocas de Crowley (Imperador = Tzaddi, Estrela = Heh).
   Os textos "sentido" são resumos escritos por este projeto para orientar a leitura: NÃO são citações de Crowley.
   As imagens das cartas (arte de Frieda Harris) não são reproduzidas aqui. */

const ARCANOS_MAIORES = [
  { n: "0", nome: "O Louco", ingles: "The Fool", letra: "Aleph", hebraico: "א", valor: 1, caminho: 11, atrib: "Ar", tipo: "elemento",
    sentido: "Começo absoluto, liberdade, o salto no desconhecido sem plano. Pede confiança e abertura; ao contrário, imprudência." },
  { n: "I", nome: "O Mago", ingles: "The Magus", letra: "Beth", hebraico: "ב", valor: 2, caminho: 12, atrib: "Mercúrio", tipo: "planeta",
    sentido: "Vontade em ação, comunicação, habilidade e as ferramentas à mão. Também alerta para truque e conversa enganosa." },
  { n: "II", nome: "A Sacerdotisa", ingles: "The Priestess", letra: "Gimel", hebraico: "ג", valor: 3, caminho: 13, atrib: "Lua", tipo: "planeta",
    sentido: "Intuição, silêncio, conhecimento que ainda não se mostra. Esperar e ouvir antes de agir." },
  { n: "III", nome: "A Imperatriz", ingles: "The Empress", letra: "Daleth", hebraico: "ד", valor: 4, caminho: 14, atrib: "Vênus", tipo: "planeta",
    sentido: "Fertilidade, beleza, amor, crescimento natural das coisas. Abundância e cuidado." },
  { n: "IV", nome: "O Imperador", ingles: "The Emperor", letra: "Tzaddi", hebraico: "צ", valor: 90, caminho: 28, atrib: "Áries", tipo: "signo",
    sentido: "Autoridade, estrutura, iniciativa e liderança. Construir e governar; em excesso, rigidez e dominação." },
  { n: "V", nome: "O Hierofante", ingles: "The Hierophant", letra: "Vav", hebraico: "ו", valor: 6, caminho: 16, atrib: "Touro", tipo: "signo",
    sentido: "Ensino, tradição, iniciação, o mestre e a revelação. Aprender com quem já trilhou o caminho." },
  { n: "VI", nome: "Os Amantes", ingles: "The Lovers", letra: "Zain", hebraico: "ז", valor: 7, caminho: 17, atrib: "Gêmeos", tipo: "signo",
    sentido: "União dos opostos, escolha, análise e síntese. Uma decisão que junta duas partes." },
  { n: "VII", nome: "O Carro", ingles: "The Chariot", letra: "Cheth", hebraico: "ח", valor: 8, caminho: 18, atrib: "Câncer", tipo: "signo",
    sentido: "Avanço protegido, vitória pela disciplina, guardar o essencial enquanto se move." },
  { n: "VIII", nome: "Ajustamento", ingles: "Adjustment", letra: "Lamed", hebraico: "ל", valor: 30, caminho: 22, atrib: "Libra", tipo: "signo",
    sentido: "Equilíbrio, justiça, causa e efeito. Cada ação volta como resultado; pede honestidade e ajuste fino." },
  { n: "IX", nome: "O Eremita", ingles: "The Hermit", letra: "Yod", hebraico: "י", valor: 10, caminho: 20, atrib: "Virgem", tipo: "signo",
    sentido: "Recolhimento, sabedoria interior, busca solitária. Iluminar o próprio caminho." },
  { n: "X", nome: "Fortuna", ingles: "Fortune", letra: "Kaph", hebraico: "כ", valor: 20, caminho: 21, atrib: "Júpiter", tipo: "planeta",
    sentido: "Mudança de ciclo, sorte, movimento que ninguém controla. Aproveitar a virada da roda." },
  { n: "XI", nome: "Luxúria", ingles: "Lust", letra: "Teth", hebraico: "ט", valor: 9, caminho: 19, atrib: "Leão", tipo: "signo",
    sentido: "Força vital, coragem, paixão e êxtase. Energia intensa guiada com alegria, não reprimida." },
  { n: "XII", nome: "O Enforcado", ingles: "The Hanged Man", letra: "Mem", hebraico: "מ", valor: 40, caminho: 23, atrib: "Água", tipo: "elemento",
    sentido: "Sacrifício, entrega, ver tudo de cabeça para baixo. Uma pausa que muda o ponto de vista." },
  { n: "XIII", nome: "A Morte", ingles: "Death", letra: "Nun", hebraico: "נ", valor: 50, caminho: 24, atrib: "Escorpião", tipo: "signo",
    sentido: "Transformação, fim que abre espaço para o novo. Raramente fala de morte física." },
  { n: "XIV", nome: "Arte", ingles: "Art", letra: "Samekh", hebraico: "ס", valor: 60, caminho: 25, atrib: "Sagitário", tipo: "signo",
    sentido: "Alquimia, mistura dos opostos, criatividade, moderação. Juntar o que parecia incompatível." },
  { n: "XV", nome: "O Diabo", ingles: "The Devil", letra: "Ayin", hebraico: "ע", valor: 70, caminho: 26, atrib: "Capricórnio", tipo: "signo",
    sentido: "Matéria, desejo, força criativa terrena, ambição. Também apego, ilusão e o que prende." },
  { n: "XVI", nome: "A Torre", ingles: "The Tower", letra: "Peh", hebraico: "פ", valor: 80, caminho: 27, atrib: "Marte", tipo: "planeta",
    sentido: "Ruptura súbita, destruição do que é falso, revelação. Doloroso, mas libertador." },
  { n: "XVII", nome: "A Estrela", ingles: "The Star", letra: "Heh", hebraico: "ה", valor: 5, caminho: 15, atrib: "Aquário", tipo: "signo",
    sentido: "Esperança, inspiração, renovação, a própria estrela de cada um. Calma depois da tempestade." },
  { n: "XVIII", nome: "A Lua", ingles: "The Moon", letra: "Qoph", hebraico: "ק", valor: 100, caminho: 29, atrib: "Peixes", tipo: "signo",
    sentido: "Ilusão, medo, sonho, o limiar antes da luz. Atravessar a noite sem confiar só nas aparências." },
  { n: "XIX", nome: "O Sol", ingles: "The Sun", letra: "Resh", hebraico: "ר", valor: 200, caminho: 30, atrib: "Sol", tipo: "planeta",
    sentido: "Clareza, alegria, sucesso, vitalidade. Tudo se mostra como é." },
  { n: "XX", nome: "O Aeon", ingles: "The Aeon", letra: "Shin", hebraico: "ש", valor: 300, caminho: 31, atrib: "Fogo (e Espírito)", tipo: "elemento",
    sentido: "Despertar, nova era, julgamento final de um ciclo. Na Thelema, o Aeon de Hórus." },
  { n: "XXI", nome: "O Universo", ingles: "The Universe", letra: "Tav", hebraico: "ת", valor: 400, caminho: 32, atrib: "Saturno (e Terra)", tipo: "planeta",
    sentido: "Conclusão, integração, a obra completa. Fim de um caminho e prontidão para o próximo." }
];

const NAIPES = {
  paus: { nome: "Paus", ingles: "Wands", elemento: "Fogo", letra: "Yod", tema: "vontade, energia, ação" },
  copas: { nome: "Copas", ingles: "Cups", elemento: "Água", letra: "Heh", tema: "emoções, relações, intuição" },
  espadas: { nome: "Espadas", ingles: "Swords", elemento: "Ar", letra: "Vav", tema: "mente, palavras, conflitos" },
  discos: { nome: "Discos", ingles: "Disks", elemento: "Terra", letra: "Heh final", tema: "corpo, trabalho, dinheiro" }
};

/* Menores numerados: título de Thoth (inglês e tradução), decanato (planeta em signo) e sefirá do número. */
const SEFIRA_DO_NUMERO = { 1: "Kether", 2: "Chokmah", 3: "Binah", 4: "Chesed", 5: "Geburah", 6: "Tiphareth", 7: "Netzach", 8: "Hod", 9: "Yesod", 10: "Malkuth" };
const MENORES = [
  ["paus", 1, "Root of the Powers of Fire", "Raiz dos poderes do Fogo", "—", "Impulso criativo puro, a centelha de um novo começo."],
  ["paus", 2, "Dominion", "Domínio", "Marte em Áries", "Força para conquistar; decidir para onde ir."],
  ["paus", 3, "Virtue", "Virtude", "Sol em Áries", "Integridade, iniciativa bem estabelecida, primeiros frutos."],
  ["paus", 4, "Completion", "Conclusão", "Vênus em Áries", "Algo terminado com harmonia; celebração."],
  ["paus", 5, "Strife", "Contenda", "Saturno em Leão", "Disputa, energia travada, esforço contra resistência."],
  ["paus", 6, "Victory", "Vitória", "Júpiter em Leão", "Sucesso reconhecido, equilíbrio da energia."],
  ["paus", 7, "Valour", "Valor", "Marte em Leão", "Coragem diante de desvantagem; lutar sem garantia."],
  ["paus", 8, "Swiftness", "Rapidez", "Mercúrio em Sagitário", "Velocidade, notícias, comunicação rápida."],
  ["paus", 9, "Strength", "Força", "Lua em Sagitário", "Resistência, saúde, força que se renova."],
  ["paus", 10, "Oppression", "Opressão", "Saturno em Sagitário", "Energia em excesso que vira peso e tirania."],
  ["copas", 1, "Root of the Powers of Water", "Raiz dos poderes da Água", "—", "Abertura emocional, amor e receptividade em estado puro."],
  ["copas", 2, "Love", "Amor", "Vênus em Câncer", "Encontro, harmonia entre duas pessoas ou partes."],
  ["copas", 3, "Abundance", "Abundância", "Mercúrio em Câncer", "Fartura, alegria compartilhada, colheita."],
  ["copas", 4, "Luxury", "Luxo", "Lua em Câncer", "Conforto que começa a acomodar; prazer estável."],
  ["copas", 5, "Disappointment", "Decepção", "Marte em Escorpião", "Expectativa frustrada, perda emocional."],
  ["copas", 6, "Pleasure", "Prazer", "Sol em Escorpião", "Bem-estar, desejo satisfeito de forma saudável."],
  ["copas", 7, "Debauch", "Devassidão", "Vênus em Escorpião", "Excesso, ilusão, prazer que intoxica."],
  ["copas", 8, "Indolence", "Indolência", "Saturno em Peixes", "Cansaço, estagnação, abandono do que já não alimenta."],
  ["copas", 9, "Happiness", "Felicidade", "Júpiter em Peixes", "Contentamento pleno, desejo realizado."],
  ["copas", 10, "Satiety", "Saciedade", "Marte em Peixes", "Plenitude que já começa a transbordar e mudar."],
  ["espadas", 1, "Root of the Powers of Air", "Raiz dos poderes do Ar", "—", "Clareza mental, a ideia que corta e define."],
  ["espadas", 2, "Peace", "Paz", "Lua em Libra", "Trégua mental, equilíbrio entre forças opostas."],
  ["espadas", 3, "Sorrow", "Tristeza", "Saturno em Libra", "Dor, separação, mágoa que precisa ser sentida."],
  ["espadas", 4, "Truce", "Trégua", "Júpiter em Libra", "Descanso, pausa negociada, recuperação."],
  ["espadas", 5, "Defeat", "Derrota", "Vênus em Aquário", "Perda, fraqueza, plano que não se sustentou."],
  ["espadas", 6, "Science", "Ciência", "Mercúrio em Aquário", "Raciocínio claro, método, solução inteligente."],
  ["espadas", 7, "Futility", "Futilidade", "Lua em Aquário", "Esforço vão, hesitação, estratégia que não leva a nada."],
  ["espadas", 8, "Interference", "Interferência", "Júpiter em Gêmeos", "Obstáculos, distração, ideias que atrapalham."],
  ["espadas", 9, "Cruelty", "Crueldade", "Marte em Gêmeos", "Angústia, pensamento obsessivo, sofrimento mental."],
  ["espadas", 10, "Ruin", "Ruína", "Sol em Gêmeos", "Fim doloroso de algo mental; razão levada ao colapso."],
  ["discos", 1, "Root of the Powers of Earth", "Raiz dos poderes da Terra", "—", "Base material, oportunidade concreta, semente de prosperidade."],
  ["discos", 2, "Change", "Mudança", "Júpiter em Capricórnio", "Equilibrar várias coisas ao mesmo tempo; adaptação."],
  ["discos", 3, "Works", "Obras", "Marte em Capricórnio", "Trabalho construtivo, projeto tomando forma."],
  ["discos", 4, "Power", "Poder", "Sol em Capricórnio", "Estabilidade, segurança material, ordem."],
  ["discos", 5, "Worry", "Preocupação", "Mercúrio em Touro", "Aflição material, tensão, dificuldade financeira."],
  ["discos", 6, "Success", "Sucesso", "Lua em Touro", "Ganho conquistado, equilíbrio entre dar e receber."],
  ["discos", 7, "Failure", "Fracasso", "Saturno em Touro", "Colheita adiada, esforço sem retorno imediato."],
  ["discos", 8, "Prudence", "Prudência", "Sol em Virgem", "Cuidado, paciência, crescimento lento e seguro."],
  ["discos", 9, "Gain", "Ganho", "Vênus em Virgem", "Prosperidade, conforto conquistado."],
  ["discos", 10, "Wealth", "Riqueza", "Mercúrio em Virgem", "Riqueza consolidada, herança, ciclo material completo."]
].map(([naipe, numero, ingles, titulo, decanato, sentido]) => ({ naipe, numero, ingles, titulo, decanato, sefira: SEFIRA_DO_NUMERO[numero], sentido }));

/* Cartas da corte de Thoth: Cavaleiro (Fogo), Rainha (Água), Príncipe (Ar), Princesa (Terra) de cada naipe. */
const CORTE = [
  ["Cavaleiro", "Knight", "Fogo", "a parte rápida e impetuosa do elemento"],
  ["Rainha", "Queen", "Água", "a parte receptiva e reflexiva do elemento"],
  ["Príncipe", "Prince", "Ar", "a parte intelectual e em movimento do elemento"],
  ["Princesa", "Princess", "Terra", "a parte concreta, que dá forma ao elemento"]
];
const CARTAS_CORTE = Object.entries(NAIPES).flatMap(([chave, n]) =>
  CORTE.map(([titulo, ingles, sub, papel]) => ({
    naipe: chave, titulo, ingles: `${ingles} of ${n.ingles}`, nome: `${titulo} de ${n.nome}`,
    subelemento: `${sub} de ${n.elemento}`,
    sentido: `${titulo} de ${n.nome}: ${papel} (${n.elemento}: ${n.tema}). Costuma indicar uma pessoa ou atitude com esse temperamento.`
  }))
);

/* Sefirot da Árvore da Vida (777, colunas básicas). */
const SEFIROT = [
  { n: 1, nome: "Kether", sentido: "Coroa", planeta: "Primum Mobile", cartas: "Ases" },
  { n: 2, nome: "Chokmah", sentido: "Sabedoria", planeta: "Zodíaco", cartas: "Dois, Cavaleiros" },
  { n: 3, nome: "Binah", sentido: "Entendimento", planeta: "Saturno", cartas: "Três, Rainhas" },
  { n: 4, nome: "Chesed", sentido: "Misericórdia", planeta: "Júpiter", cartas: "Quatro" },
  { n: 5, nome: "Geburah", sentido: "Severidade", planeta: "Marte", cartas: "Cinco" },
  { n: 6, nome: "Tiphareth", sentido: "Beleza", planeta: "Sol", cartas: "Seis, Príncipes" },
  { n: 7, nome: "Netzach", sentido: "Vitória", planeta: "Vênus", cartas: "Sete" },
  { n: 8, nome: "Hod", sentido: "Esplendor", planeta: "Mercúrio", cartas: "Oito" },
  { n: 9, nome: "Yesod", sentido: "Fundamento", planeta: "Lua", cartas: "Nove" },
  { n: 10, nome: "Malkuth", sentido: "Reino", planeta: "Terra (elementos)", cartas: "Dez, Princesas" }
];
