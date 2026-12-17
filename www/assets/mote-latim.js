/* Latim do mote (mote.html): um dicionário pequeno com as palavras dos motes famosos e outras comuns em motes,
   e um analisador que acha a forma de cada palavra (futuro, presente, caso do nome…).
   O sentido de cada palavra é o do dicionário latino comum; quando a palavra não está aqui, a página diz isso.
   Só olha as terminações (como -abo, “eu vou …”) quando não conhece a palavra, e avisa que é um palpite. */
(function () {
  'use strict';
  // a língua da página: no site em inglês (/en/, <html lang="en">) o sentido de cada palavra vem em inglês.
  // O campo continua se chamando "pt" (e "ptInf"): é o sentido na língua da página. O latim é o mesmo.
  var INGLES = typeof document !== 'undefined' && !/^pt/i.test(document.documentElement.lang || '');

  /* ---------------- verbos ----------------
     [lema, conjugação, radical do presente, radical do perfeito, infinitivo em português, trocas do português]
     conjugação: 1 (amo, amare), 2 (moneo), 3 (rego), 3i (capio), 4 (audio); 'd' no fim = depoente (forma passiva, sentido ativo).
     trocas: formas irregulares do português (p1 presente eu, p3 presente ele, f1 perfeito eu, f3 perfeito ele, s subjuntivo). */
  var VERBOS = [
    ['perduro', 1, 'perdur', 'perduravi', 'perdurar'],
    ['persevero', 1, 'persever', 'perseveravi', 'perseverar'],
    ['ambulo', 1, 'ambul', 'ambulavi', 'caminhar'],
    ['laboro', 1, 'labor', 'laboravi', 'trabalhar'],
    ['oro', 1, 'or', 'oravi', 'orar'],
    ['spero', 1, 'sper', 'speravi', 'esperar'],
    ['amo', 1, 'am', 'amavi', 'amar'],
    ['vigilo', 1, 'vigil', 'vigilavi', 'vigiar'],
    ['servo', 1, 'serv', 'servavi', 'guardar'],
    ['sto', 1, 'st', 'steti', 'ficar firme', { p1: 'fico firme', p3: 'fica firme', f1: 'fiquei firme', f3: 'ficou firme', fu1: 'ficarei firme', fu3: 'ficará firme', s: 'fique firme', i: 'fica firme', inf: 'ficar firme' }],
    ['dono', 1, 'don', 'donavi', 'dar de presente', { p1: 'dou de presente', p3: 'dá de presente', f1: 'dei de presente', f3: 'deu de presente', fu1: 'darei de presente', fu3: 'dará de presente', s: 'dê de presente', i: 'dá de presente', inf: 'dar de presente' }],
    ['do', 1, 'd', 'dedi', 'dar', { p1: 'dou', p3: 'dá', f1: 'dei', f3: 'deu', s: 'dê', i: 'dá' }],
    ['libero', 1, 'liber', 'liberavi', 'libertar'],
    ['creo', 1, 'cre', 'creavi', 'criar'],
    ['regno', 1, 'regn', 'regnavi', 'reinar'],
    ['supero', 1, 'super', 'superavi', 'superar'],
    ['illumino', 1, 'illumin', 'illuminavi', 'iluminar'],
    ['purgo', 1, 'purg', 'purgavi', 'purificar', { f1: 'purifiquei', s: 'purifique' }],
    ['exspecto', 1, 'exspect', 'exspectavi', 'esperar'],
    ['tolero', 1, 'toler', 'toleravi', 'suportar'],
    ['pugno', 1, 'pugn', 'pugnavi', 'lutar'],
    ['vigeo', 2, 'vig', 'vigui', 'ter força'],
    ['video', 2, 'vid', 'vidi', 'ver', { p1: 'vejo', p3: 'vê', f1: 'vi', f3: 'viu', s: 'veja', i: 'vê' }],
    ['habeo', 2, 'hab', 'habui', 'ter', { p1: 'tenho', p3: 'tem', f1: 'tive', f3: 'teve', s: 'tenha', i: 'tem', fu1: 'terei', fu3: 'terá' }],
    ['maneo', 2, 'man', 'mansi', 'permanecer', { p1: 'permaneço', s: 'permaneça' }],
    ['audeo', 2, 'aud', null, 'ousar'],
    ['taceo', 2, 'tac', 'tacui', 'calar', { p1: 'calo', s: 'cale' }],
    ['sileo', 2, 'sil', 'silui', 'ficar em silêncio', { p1: 'fico em silêncio', p3: 'fica em silêncio', f1: 'fiquei em silêncio', f3: 'ficou em silêncio', fu1: 'ficarei em silêncio', fu3: 'ficará em silêncio', s: 'fique em silêncio', i: 'fica em silêncio', inf: 'ficar em silêncio' }],
    ['valeo', 2, 'val', 'valui', 'ter força'],
    ['praevaleo', 2, 'praeval', 'praevalui', 'prevalecer', { p1: 'prevaleço', s: 'prevaleça' }],
    ['luceo', 2, 'luc', 'luxi', 'brilhar'],
    ['ardeo', 2, 'ard', 'arsi', 'arder'],
    ['doceo', 2, 'doc', 'docui', 'ensinar'],
    ['moveo', 2, 'mov', 'movi', 'mover'],
    ['vinco', 3, 'vinc', 'vici', 'vencer', { p1: 'venço', s: 'vença' }],
    ['quaero', 3, 'quaer', 'quaesivi', 'buscar', { f1: 'busquei', s: 'busque' }],
    ['nosco', 3, 'nosc', 'novi', 'conhecer', { p1: 'conheço', s: 'conheça' }],
    ['cognosco', 3, 'cognosc', 'cognovi', 'conhecer', { p1: 'conheço', s: 'conheça' }],
    ['intellego', 3, 'intelleg', 'intellexi', 'entender'],
    ['intelligo', 3, 'intellig', 'intellexi', 'entender'],
    ['resurgo', 3, 'resurg', 'resurrexi', 'ressurgir', { p1: 'ressurjo', s: 'ressurja' }],
    ['surgo', 3, 'surg', 'surrexi', 'erguer-se', { p1: 'ergo-me', p3: 'ergue-se', f1: 'ergui-me', f3: 'ergueu-se', fu1: 'vou me erguer', fu3: 'vai se erguer', s: 'erga-se', i: 'ergue-te', inf: 'erguer-se' }],
    ['ascendo', 3, 'ascend', 'ascendi', 'subir', { p1: 'subo', p3: 'sobe', i: 'sobe' }],
    ['credo', 3, 'cred', 'credidi', 'crer', { p1: 'creio', p3: 'crê', f1: 'cri', f3: 'creu', fu1: 'acreditarei', fu3: 'acreditará', s: 'creia', i: 'crê' }],
    ['vivo', 3, 'viv', 'vixi', 'viver'],
    ['dico', 3, 'dic', 'dixi', 'dizer', { p1: 'digo', p3: 'diz', f1: 'disse', f3: 'disse', fu1: 'direi', fu3: 'dirá', s: 'diga', i: 'diz' }],
    ['lego', 3, 'leg', 'legi', 'ler', { p1: 'leio', p3: 'lê', f1: 'li', f3: 'leu', s: 'leia', i: 'lê' }],
    ['scribo', 3, 'scrib', 'scripsi', 'escrever'],
    ['peto', 3, 'pet', 'petivi', 'buscar', { f1: 'busquei', s: 'busque' }],
    ['tendo', 3, 'tend', 'tetendi', 'tender'],
    ['colo', 3, 'col', 'colui', 'cultivar'],
    ['respicio', '3i', 'respic', 'respexi', 'olhar para', { p1: 'olho para', p3: 'olha para', f1: 'olhei para', f3: 'olhou para', fu1: 'olharei para', fu3: 'olhará para', s: 'olhe para', i: 'olha para', inf: 'olhar para' }],
    ['aspicio', '3i', 'aspic', 'aspexi', 'contemplar'],
    ['facio', '3i', 'fac', 'feci', 'fazer', { p1: 'faço', p3: 'faz', f1: 'fiz', f3: 'fez', fu1: 'farei', fu3: 'fará', s: 'faça', i: 'faz' }],
    ['cupio', '3i', 'cup', 'cupivi', 'desejar'],
    ['sapio', '3i', 'sap', 'sapivi', 'saber', { p1: 'sei', p3: 'sabe', f1: 'soube', f3: 'soube', s: 'saiba', i: 'sabe' }],
    ['scio', 4, 'sc', 'scivi', 'saber', { p1: 'sei', p3: 'sabe', f1: 'soube', f3: 'soube', s: 'saiba', i: 'sabe' }],
    ['audio', 4, 'aud', 'audivi', 'ouvir', { p1: 'ouço', s: 'ouça' }],
    ['venio', 4, 'ven', 'veni', 'vir', { p1: 'venho', p3: 'vem', f1: 'vim', f3: 'veio', fu1: 'virei', fu3: 'virá', s: 'venha', i: 'vem' }],
    ['invenio', 4, 'inven', 'inveni', 'encontrar'],
    ['servio', 4, 'serv', 'servivi', 'servir', { p1: 'sirvo', s: 'sirva' }],
    ['custodio', 4, 'custod', 'custodivi', 'guardar'],
    ['progredior', '3id', 'progred', null, 'avançar', { p1: 'avanço', s: 'avance' }],
    ['progradior', '3id', 'prograd', null, 'avançar', { p1: 'avanço', s: 'avance' }],
    ['ingredior', '3id', 'ingred', null, 'entrar'],
    ['patior', '3id', 'pat', null, 'suportar'],
    ['orior', '4d', 'or', null, 'nascer'],
    ['sequor', '3d', 'sequ', null, 'seguir', { p1: 'sigo', s: 'siga' }],
    ['loquor', '3d', 'loqu', null, 'falar'],
    ['conor', '1d', 'con', null, 'tentar'],
    ['miror', '1d', 'mir', null, 'admirar']
  ];
  // "progradior" é a grafia do mote de Frank Bennett (a fonte diz que é uma forma aproximada de progredior)

  // verbos irregulares: cada forma escrita à mão [forma latina, código, português]
  var IRREG = {
    sum: ['ser', [['sum', 'p1', 'sou'], ['es', 'p2', 'és'], ['est', 'p3', 'é'], ['sumus', 'p1p', 'somos'], ['sunt', 'p3p', 'são'], ['ero', 'fu1', 'serei'], ['erit', 'fu3', 'será'],
      ['fui', 'f1', 'fui'], ['fuit', 'f3', 'foi (ou houve)'], ['esse', 'inf', 'ser'], ['sit', 's3', 'que seja (ou haja)'], ['sim', 's1', 'que eu seja'], ['esto', 'i', 'sê'], ['eram', 'im1', 'era'], ['erat', 'im3', 'era']]],
    fio: ['tornar-se', [['fio', 'p1', 'torno-me'], ['fit', 'p3', 'torna-se'], ['fiam', 'fu1', 'vou me tornar'], ['fiet', 'fu3', 'vai se tornar'], ['fiat', 's3', 'faça-se (ou haja)'], ['fiant', 's3p', 'façam-se'], ['fieri', 'inf', 'tornar-se'], ['factus', 'pp', 'feito']]],
    volo: ['querer', [['volo', 'p1', 'quero'], ['vult', 'p3', 'quer'], ['volumus', 'p1p', 'queremos'], ['volam', 'fu1', 'quererei'], ['volet', 'fu3', 'quererá'], ['volui', 'f1', 'quis'], ['voluit', 'f3', 'quis'], ['velle', 'inf', 'querer'], ['velim', 's1', 'que eu queira'], ['velit', 's3', 'que queira']]],
    eo: ['ir', [['eo', 'p1', 'vou'], ['it', 'p3', 'vai'], ['ibo', 'fu1', 'irei'], ['ibit', 'fu3', 'irá'], ['ivi', 'f1', 'fui'], ['ii', 'f1', 'fui'], ['ire', 'inf', 'ir'], ['i', 'i', 'vai'], ['eam', 's1', 'que eu vá'], ['eat', 's3', 'que vá']]],
    possum: ['poder', [['possum', 'p1', 'posso'], ['potest', 'p3', 'pode'], ['potero', 'fu1', 'poderei'], ['poterit', 'fu3', 'poderá'], ['potui', 'f1', 'pude'], ['posse', 'inf', 'poder']]],
    fero: ['levar', [['fero', 'p1', 'levo'], ['fert', 'p3', 'leva'], ['feram', 'fu1', 'levarei'], ['feret', 'fu3', 'levará'], ['tuli', 'f1', 'levei'], ['ferre', 'inf', 'levar'], ['fer', 'i', 'leva']]],
    datus: ['dar', [['data', 'pp', 'dada'], ['datus', 'pp', 'dado'], ['datum', 'pp', 'dado']]]
  };

  /* ---------------- nomes e adjetivos ----------------
     nomes: [nominativo, genitivo, gênero, português singular, português plural]
     adjetivos: [masculino, feminino, neutro, genitivo, 'adj', português] (a forma do português não muda aqui) */
  var NOMES = [
    ['lux', 'lucis', 'f', 'luz', 'luzes'], ['ignis', 'ignis', 'm', 'fogo', 'fogos'], ['astrum', 'astri', 'n', 'estrela', 'estrelas'], ['stella', 'stellae', 'f', 'estrela', 'estrelas'],
    ['deus', 'dei', 'm', 'Deus', 'deuses'], ['dux', 'ducis', 'm', 'guia', 'guias'], ['comes', 'comitis', 'm', 'companheiro', 'companheiros'], ['ferrum', 'ferri', 'n', 'ferro (a espada)', 'ferros'],
    ['veritas', 'veritatis', 'f', 'verdade', 'verdades'], ['numen', 'numinis', 'n', 'favor divino', 'poderes divinos'], ['spes', 'spei', 'f', 'esperança', 'esperanças'],
    ['gloria', 'gloriae', 'f', 'glória', 'glórias'], ['vestigium', 'vestigii', 'n', 'passo (pegada)', 'passos (pegadas)'], ['daemon', 'daemonis', 'm', 'demônio', 'demônios'],
    ['demon', 'demonis', 'm', 'demônio', 'demônios'], ['sapientia', 'sapientiae', 'f', 'sabedoria', 'sabedorias'], ['donum', 'doni', 'n', 'dom (presente)', 'dons'],
    ['fortuna', 'fortunae', 'f', 'sorte (acaso)', 'sortes'], ['fides', 'fidei', 'f', 'fé', 'fés'], ['scientia', 'scientiae', 'f', 'conhecimento', 'conhecimentos'],
    ['causa', 'causae', 'f', 'causa', 'causas'], ['finis', 'finis', 'm', 'fim', 'fins'], ['oriens', 'orientis', 'm', 'Oriente', 'Orientes'], ['pax', 'pacis', 'f', 'paz', 'pazes'],
    ['perseverantia', 'perseverantiae', 'f', 'perseverança', 'perseveranças'], ['cura', 'curae', 'f', 'cuidado', 'cuidados'], ['quies', 'quietis', 'f', 'descanso', 'descansos'],
    ['quaestor', 'quaestoris', 'm', 'buscador', 'buscadores'], ['vis', 'vis', 'f', 'força', 'forças'], ['universum', 'universi', 'n', 'universo', 'universos'],
    ['verum', 'veri', 'n', 'verdade', 'verdades'], ['voluntas', 'voluntatis', 'f', 'vontade', 'vontades'], ['amor', 'amoris', 'm', 'amor', 'amores'], ['vita', 'vitae', 'f', 'vida', 'vidas'],
    ['mors', 'mortis', 'f', 'morte', 'mortes'], ['sol', 'solis', 'm', 'Sol', 'sóis'], ['luna', 'lunae', 'f', 'Lua', 'luas'], ['terra', 'terrae', 'f', 'terra', 'terras'],
    ['aqua', 'aquae', 'f', 'água', 'águas'], ['ventus', 'venti', 'm', 'vento', 'ventos'], ['caelum', 'caeli', 'n', 'céu', 'céus'], ['nox', 'noctis', 'f', 'noite', 'noites'],
    ['dies', 'diei', 'm', 'dia', 'dias'], ['tenebrae', 'tenebrarum', 'fp', 'trevas', 'trevas'], ['silentium', 'silentii', 'n', 'silêncio', 'silêncios'], ['verbum', 'verbi', 'n', 'palavra', 'palavras'],
    ['crux', 'crucis', 'f', 'cruz', 'cruzes'], ['rosa', 'rosae', 'f', 'rosa', 'rosas'], ['aurum', 'auri', 'n', 'ouro', 'ouros'], ['argentum', 'argenti', 'n', 'prata', 'pratas'],
    ['serpens', 'serpentis', 'm', 'serpente', 'serpentes'], ['leo', 'leonis', 'm', 'leão', 'leões'], ['aquila', 'aquilae', 'f', 'águia', 'águias'], ['columba', 'columbae', 'f', 'pomba', 'pombas'],
    ['lupus', 'lupi', 'm', 'lobo', 'lobos'], ['libertas', 'libertatis', 'f', 'liberdade', 'liberdades'], ['opus', 'operis', 'n', 'obra', 'obras'], ['labor', 'laboris', 'm', 'trabalho', 'trabalhos'],
    ['animus', 'animi', 'm', 'ânimo (alma)', 'ânimos'], ['anima', 'animae', 'f', 'alma', 'almas'], ['cor', 'cordis', 'n', 'coração', 'corações'], ['mens', 'mentis', 'f', 'mente', 'mentes'],
    ['virtus', 'virtutis', 'f', 'virtude (coragem)', 'virtudes'], ['honor', 'honoris', 'm', 'honra', 'honras'], ['via', 'viae', 'f', 'caminho', 'caminhos'], ['iter', 'itineris', 'n', 'viagem', 'viagens'],
    ['mundus', 'mundi', 'm', 'mundo', 'mundos'], ['homo', 'hominis', 'm', 'ser humano', 'seres humanos'], ['vir', 'viri', 'm', 'homem', 'homens'], ['mater', 'matris', 'f', 'mãe', 'mães'],
    ['pater', 'patris', 'm', 'pai', 'pais'], ['frater', 'fratris', 'm', 'irmão', 'irmãos'], ['soror', 'sororis', 'f', 'irmã', 'irmãs'], ['rex', 'regis', 'm', 'rei', 'reis'],
    ['regnum', 'regni', 'n', 'reino', 'reinos'], ['bestia', 'bestiae', 'f', 'besta', 'bestas'], ['mysterium', 'mysterii', 'n', 'mistério', 'mistérios'], ['ars', 'artis', 'f', 'arte', 'artes'],
    ['natura', 'naturae', 'f', 'natureza', 'naturezas'], ['ordo', 'ordinis', 'm', 'ordem', 'ordens'], ['lex', 'legis', 'f', 'lei', 'leis'], ['silva', 'silvae', 'f', 'floresta', 'florestas'],
    ['mare', 'maris', 'n', 'mar', 'mares'], ['mons', 'montis', 'm', 'monte', 'montes'], ['flamma', 'flammae', 'f', 'chama', 'chamas'], ['umbra', 'umbrae', 'f', 'sombra', 'sombras'],
    ['saturnus', 'saturni', 'm', 'Saturno', 'Saturnos'], ['adonai', null, 'ind', 'o Senhor (Adonai)', null], ['thelema', null, 'ind', 'vontade (Thelema, em grego)', null],
    ['agape', null, 'ind', 'amor (Ágape, em grego)', null], ['profundum', 'profundi', 'n', 'profundeza', 'profundezas'],
    ['arduum', 'ardui', 'n', 'dificuldade (lugar íngreme)', 'dificuldades']
  ];
  var ADJETIVOS = [
    ['magnus', 'magna', 'magnum', 'magni', 'grande'], ['maior', 'maior', 'maius', 'maioris', 'maior'], ['omnis', 'omnis', 'omne', 'omnis', 'todo (tudo)'],
    ['unus', 'una', 'unum', 'unius', 'um (só)'], ['nullus', 'nulla', 'nullum', 'nullius', 'nenhum'], ['inversus', 'inversa', 'inversum', 'inversi', 'invertido (ao avesso)'],
    ['sapiens', 'sapiens', 'sapiens', 'sapientis', 'sábio'], ['fortis', 'fortis', 'forte', 'fortis', 'forte'], ['fidelis', 'fidelis', 'fidele', 'fidelis', 'fiel'],
    ['vivus', 'viva', 'vivum', 'vivi', 'vivo'], ['arduus', 'ardua', 'arduum', 'ardui', 'árduo'], ['profundus', 'profunda', 'profundum', 'profundi', 'profundo'],
    ['sanctus', 'sancta', 'sanctum', 'sancti', 'santo'], ['sacer', 'sacra', 'sacrum', 'sacri', 'sagrado'], ['liber', 'libera', 'liberum', 'liberi', 'livre'],
    ['aeternus', 'aeterna', 'aeternum', 'aeterni', 'eterno'], ['solus', 'sola', 'solum', 'solius', 'só (sozinho)'], ['totus', 'tota', 'totum', 'totius', 'inteiro (todo)'],
    ['altus', 'alta', 'altum', 'alti', 'alto'], ['novus', 'nova', 'novum', 'novi', 'novo'], ['verus', 'vera', 'verum', 'veri', 'verdadeiro'], ['aureus', 'aurea', 'aureum', 'aurei', 'de ouro'],
    ['ignotus', 'ignota', 'ignotum', 'ignoti', 'desconhecido'], ['purus', 'pura', 'purum', 'puri', 'puro'], ['occultus', 'occulta', 'occultum', 'occulti', 'oculto'],
    ['datus', 'data', 'datum', 'dati', 'dado'], ['divinus', 'divina', 'divinum', 'divini', 'divino'], ['niger', 'nigra', 'nigrum', 'nigri', 'negro'], ['albus', 'alba', 'album', 'albi', 'branco'],
    ['rubeus', 'rubea', 'rubeum', 'rubei', 'vermelho'], ['argenteus', 'argentea', 'argenteum', 'argentei', 'de prata']
  ];
  // palavras que não mudam: [palavra, classe, português, caso que pede]
  var FIXAS = [
    ['per', 'prep', 'por (através de)', 'acc'], ['ad', 'prep', 'até (para)', 'acc'], ['ex', 'prep', 'de (vindo de)', 'abl'], ['e', 'prep', 'de (vindo de)', 'abl'], ['a', 'prep', 'de (a partir de)', 'abl'],
    ['ab', 'prep', 'de (a partir de)', 'abl'], ['de', 'prep', 'de (sobre)', 'abl'], ['in', 'prep', 'em', 'abl|acc'], ['sub', 'prep', 'sob', 'abl|acc'], ['cum', 'prep', 'com', 'abl'],
    ['sine', 'prep', 'sem', 'abl'], ['pro', 'prep', 'por (a favor de)', 'abl'], ['post', 'prep', 'depois de', 'acc'], ['ante', 'prep', 'antes de', 'acc'], ['trans', 'prep', 'além de', 'acc'],
    ['inter', 'prep', 'entre', 'acc'], ['super', 'prep', 'sobre', 'acc'], ['contra', 'prep', 'contra', 'acc'], ['ultra', 'prep', 'além de', 'acc'], ['usque', 'adv', 'até', ''],
    ['et', 'conj', 'e', ''], ['ac', 'conj', 'e', ''], ['atque', 'conj', 'e', ''], ['aut', 'conj', 'ou', ''], ['vel', 'conj', 'ou', ''], ['sed', 'conj', 'mas', ''], ['nec', 'conj', 'nem', ''], ['neque', 'conj', 'nem', ''],
    ['non', 'adv', 'não', ''], ['ne', 'adv', 'não', ''], ['semper', 'adv', 'sempre', ''], ['numquam', 'adv', 'nunca', ''], ['nunquam', 'adv', 'nunca', ''], ['retrorsum', 'adv', 'para trás', ''],
    ['recte', 'adv', 'com retidão (direito)', ''], ['fortiter', 'adv', 'com força', ''], ['nunc', 'adv', 'agora', ''], ['hic', 'adv', 'aqui', ''], ['ita', 'adv', 'assim', ''], ['sic', 'adv', 'assim', ''],
    ['iam', 'adv', 'já', ''], ['tandem', 'adv', 'enfim', ''], ['solum', 'adv', 'somente', ''], ['ego', 'pron', 'eu', ''], ['tu', 'pron', 'tu', ''], ['nos', 'pron', 'nós', ''], ['me', 'pron', 'me (a mim)', ''],
    ['mihi', 'pron', 'para mim', ''], ['te', 'pron', 'te (a ti)', ''], ['nihil', 'pron', 'nada', ''], ['quis', 'pron', 'quem', ''], ['qui', 'pron', 'quem (aquele que)', ''], ['quid', 'pron', 'o quê', ''], ['ut', 'conj', 'para que', ''],
    ['si', 'conj', 'se', ''], ['quia', 'conj', 'porque', ''], ['ubi', 'adv', 'onde', ''], ['unde', 'adv', 'de onde', '']
  ];

  /* ---------------- o sentido em inglês (só no site em inglês) ----------------
     verbos: lema → [forma básica, passado, (opcional) trocas como no português: p1, p3, fu1… e ing]
     nomes: lema → [singular, plural]; adjetivos e palavras fixas: lema → sentido */
  var VERBOS_EN = {
    perduro: ['endure', 'endured'], persevero: ['persevere', 'persevered'], ambulo: ['walk', 'walked'], laboro: ['work', 'worked'],
    oro: ['pray', 'prayed'], spero: ['hope', 'hoped'], amo: ['love', 'loved'], vigilo: ['keep watch', 'kept watch'], servo: ['keep', 'kept'],
    sto: ['stand firm', 'stood firm'], dono: ['give as a gift', 'gave as a gift'], 'do': ['give', 'gave'], libero: ['set free', 'set free', { ing: 'setting free' }],
    creo: ['create', 'created'], regno: ['reign', 'reigned'], supero: ['overcome', 'overcame'], illumino: ['illuminate', 'illuminated'],
    purgo: ['purify', 'purified'], exspecto: ['await', 'awaited'], tolero: ['bear', 'bore'], pugno: ['fight', 'fought'],
    vigeo: ['have strength', 'had strength'], video: ['see', 'saw'], habeo: ['have', 'had'], maneo: ['remain', 'remained'], audeo: ['dare', 'dared'],
    taceo: ['keep quiet', 'kept quiet'], sileo: ['keep silent', 'kept silent'], valeo: ['have strength', 'had strength'], praevaleo: ['prevail', 'prevailed'],
    luceo: ['shine', 'shone'], ardeo: ['burn', 'burned'], doceo: ['teach', 'taught'], moveo: ['move', 'moved'], vinco: ['conquer', 'conquered'],
    quaero: ['seek', 'sought'], nosco: ['know', 'knew'], cognosco: ['know', 'knew'], intellego: ['understand', 'understood'], intelligo: ['understand', 'understood'],
    resurgo: ['rise again', 'rose again'], surgo: ['rise', 'rose'], ascendo: ['ascend', 'ascended'], credo: ['believe', 'believed'], vivo: ['live', 'lived'],
    dico: ['say', 'said'], lego: ['read', 'read'], scribo: ['write', 'wrote'], peto: ['seek', 'sought'], tendo: ['strive', 'strove'], colo: ['cultivate', 'cultivated'],
    respicio: ['look to', 'looked to'], aspicio: ['behold', 'beheld'], facio: ['do', 'did'], cupio: ['desire', 'desired'], sapio: ['know', 'knew'], scio: ['know', 'knew'],
    audio: ['hear', 'heard'], venio: ['come', 'came'], invenio: ['find', 'found'], servio: ['serve', 'served'], custodio: ['guard', 'guarded'],
    progredior: ['advance', 'advanced'], progradior: ['advance', 'advanced'], ingredior: ['enter', 'entered'], patior: ['suffer', 'suffered'],
    orior: ['arise', 'arose'], sequor: ['follow', 'followed'], loquor: ['speak', 'spoke'], conor: ['try', 'tried'], miror: ['admire', 'admired']
  };
  var IRREG_EN = {
    sum: ['be', { sum: 'I am', es: 'you are', est: 'is', sumus: 'we are', sunt: 'are', ero: 'I will be', erit: 'will be', fui: 'I was', fuit: 'was (or there was)',
      esse: 'to be', sit: 'may it be (or let there be)', sim: 'may I be', esto: 'be', eram: 'I was', erat: 'was' }],
    fio: ['become', { fio: 'I become', fit: 'becomes', fiam: 'I will become', fiet: 'will become', fiat: 'let it be made (or let there be)', fiant: 'let them be made',
      fieri: 'to become', factus: 'made' }],
    volo: ['want', { volo: 'I want', vult: 'wants', volumus: 'we want', volam: 'I will want', volet: 'will want', volui: 'I wanted', voluit: 'wanted',
      velle: 'to want', velim: 'may I want', velit: 'may it want' }],
    eo: ['go', { eo: 'I go', it: 'goes', ibo: 'I will go', ibit: 'will go', ivi: 'I went', ii: 'I went', ire: 'to go', i: 'go', eam: 'may I go', eat: 'may it go' }],
    possum: ['be able', { possum: 'I can', potest: 'can', potero: 'I will be able', poterit: 'will be able', potui: 'I could', posse: 'to be able' }],
    fero: ['carry', { fero: 'I carry', fert: 'carries', feram: 'I will carry', feret: 'will carry', tuli: 'I carried', ferre: 'to carry', fer: 'carry' }],
    datus: ['give', { data: 'given', datus: 'given', datum: 'given' }]
  };
  var NOMES_EN = {
    lux: ['light', 'lights'], ignis: ['fire', 'fires'], astrum: ['star', 'stars'], stella: ['star', 'stars'], deus: ['God', 'gods'], dux: ['guide', 'guides'],
    comes: ['companion', 'companions'], ferrum: ['iron (the sword)', 'irons'], veritas: ['truth', 'truths'], numen: ['divine favor', 'divine powers'], spes: ['hope', 'hopes'],
    gloria: ['glory', 'glories'], vestigium: ['step (footprint)', 'steps (footprints)'], daemon: ['demon', 'demons'], demon: ['demon', 'demons'],
    sapientia: ['wisdom', 'wisdoms'], donum: ['gift', 'gifts'], fortuna: ['luck (chance)', 'fortunes'], fides: ['faith', 'faiths'], scientia: ['knowledge', 'kinds of knowledge'],
    causa: ['cause', 'causes'], finis: ['end', 'ends'], oriens: ['East', 'Easts'], pax: ['peace', 'peaces'], perseverantia: ['perseverance', 'perseverances'],
    cura: ['care', 'cares'], quies: ['rest', 'rests'], quaestor: ['seeker', 'seekers'], vis: ['force', 'forces'], universum: ['universe', 'universes'],
    verum: ['truth', 'truths'], voluntas: ['will', 'wills'], amor: ['love', 'loves'], vita: ['life', 'lives'], mors: ['death', 'deaths'], sol: ['Sun', 'suns'],
    luna: ['Moon', 'moons'], terra: ['earth', 'lands'], aqua: ['water', 'waters'], ventus: ['wind', 'winds'], caelum: ['heaven (sky)', 'heavens'], nox: ['night', 'nights'],
    dies: ['day', 'days'], tenebrae: ['darkness', 'darkness'], silentium: ['silence', 'silences'], verbum: ['word', 'words'], crux: ['cross', 'crosses'], rosa: ['rose', 'roses'],
    aurum: ['gold', 'golds'], argentum: ['silver', 'silvers'], serpens: ['serpent', 'serpents'], leo: ['lion', 'lions'], aquila: ['eagle', 'eagles'], columba: ['dove', 'doves'],
    lupus: ['wolf', 'wolves'], libertas: ['freedom', 'freedoms'], opus: ['work', 'works'], labor: ['labor', 'labors'], animus: ['spirit (soul)', 'spirits'], anima: ['soul', 'souls'],
    cor: ['heart', 'hearts'], mens: ['mind', 'minds'], virtus: ['virtue (courage)', 'virtues'], honor: ['honor', 'honors'], via: ['way', 'ways'], iter: ['journey', 'journeys'],
    mundus: ['world', 'worlds'], homo: ['human being', 'human beings'], vir: ['man', 'men'], mater: ['mother', 'mothers'], pater: ['father', 'fathers'], frater: ['brother', 'brothers'],
    soror: ['sister', 'sisters'], rex: ['king', 'kings'], regnum: ['kingdom', 'kingdoms'], bestia: ['beast', 'beasts'], mysterium: ['mystery', 'mysteries'], ars: ['art', 'arts'],
    natura: ['nature', 'natures'], ordo: ['order', 'orders'], lex: ['law', 'laws'], silva: ['forest', 'forests'], mare: ['sea', 'seas'], mons: ['mountain', 'mountains'],
    flamma: ['flame', 'flames'], umbra: ['shadow', 'shadows'], saturnus: ['Saturn', 'Saturns'], adonai: ['the Lord (Adonai)'], thelema: ['will (Thelema, in Greek)'],
    agape: ['love (Agape, in Greek)'], profundum: ['depth', 'depths'], arduum: ['hardship (steep place)', 'hardships']
  };
  var ADJ_EN = {
    magnus: 'great', maior: 'greater', omnis: 'every (all)', unus: 'one (alone)', nullus: 'no (none)', inversus: 'inverted (reversed)', sapiens: 'wise', fortis: 'strong',
    fidelis: 'faithful', vivus: 'alive', arduus: 'arduous', profundus: 'deep', sanctus: 'holy', sacer: 'sacred', liber: 'free', aeternus: 'eternal', solus: 'alone (only)',
    totus: 'whole (all)', altus: 'high', novus: 'new', verus: 'true', aureus: 'golden', ignotus: 'unknown', purus: 'pure', occultus: 'hidden', datus: 'given',
    divinus: 'divine', niger: 'black', albus: 'white', rubeus: 'red', argenteus: 'silver'
  };
  var FIXAS_EN = {
    per: 'through (by means of)', ad: 'to (toward)', ex: 'from (out of)', e: 'from (out of)', a: 'from (away from)', ab: 'from (away from)', de: 'from (about)', 'in': 'in',
    sub: 'under', cum: 'with', sine: 'without', pro: 'for (on behalf of)', post: 'after', ante: 'before', trans: 'across', inter: 'between', super: 'over', contra: 'against',
    ultra: 'beyond', usque: 'up to', et: 'and', ac: 'and', atque: 'and', aut: 'or', vel: 'or', sed: 'but', nec: 'nor', neque: 'nor', non: 'not', ne: 'not', semper: 'always',
    numquam: 'never', nunquam: 'never', retrorsum: 'backward', recte: 'rightly', fortiter: 'strongly', nunc: 'now', hic: 'here', ita: 'thus', sic: 'thus', iam: 'already',
    tandem: 'at last', solum: 'only', ego: 'I', tu: 'you', nos: 'we', me: 'me', mihi: 'to me', te: 'you', nihil: 'nothing', quis: 'who', qui: 'who (the one who)',
    quid: 'what', ut: 'so that', si: 'if', quia: 'because', ubi: 'where', unde: 'from where'
  };
  // o inglês do verbo: só a 1ª palavra muda (stand firm → stands firm)
  function enS(b) { var w = b.split(' '), x = w[0]; w[0] = x === 'have' ? 'has' : x === 'be' ? 'is' : /(s|x|ch|sh|o)$/.test(x) ? x + 'es' : /[^aeiou]y$/.test(x) ? x.slice(0, -1) + 'ies' : x + 's'; return w.join(' '); }
  function enIng(b) { var w = b.split(' '), x = w[0]; w[0] = /ie$/.test(x) ? x.slice(0, -2) + 'ying' : /[^e]e$/.test(x) && x !== 'be' ? x.slice(0, -1) + 'ing' : x + 'ing'; return w.join(' '); }
  function enVerbo(v, cod) {
    var b = v[0], p = v[1], tr = v[2] || {};
    if (tr[cod]) return tr[cod];
    switch (cod) {
      case 'p1': return 'I ' + b;
      case 'p2': return 'you ' + b;
      case 'p3': return enS(b);
      case 'p1p': return 'we ' + b;
      case 'p3p': return 'they ' + b;
      case 'fu1': return 'I will ' + b;
      case 'fu3': return 'will ' + b;
      case 'fu1p': return 'we will ' + b;
      case 'fu3p': return 'they will ' + b;
      case 'f1': return 'I ' + p;
      case 'f2': return 'you ' + p;
      case 'f3': return p;
      case 'f1p': return 'we ' + p;
      case 'f3p': return 'they ' + p;
      case 'im1': return 'I was ' + (tr.ing || enIng(b));
      case 'im3': return 'was ' + (tr.ing || enIng(b));
      case 's1': return 'may I ' + b;
      case 's3': return 'may it ' + b;
      case 's3p': return 'may they ' + b;
      case 'i': case 'ip': return b;
      case 'ger': return tr.ing || enIng(b);
      default: return 'to ' + b;
    }
  }

  /* ---------------- geração das formas ---------------- */
  var FORMAS = {}; // forma → [análises]
  function poe(f, a) { (FORMAS[f] = FORMAS[f] || []).push(a); }
  var CONJ = {
    '1': { p1: 'o', p2: 'as', p3: 'at', p1p: 'amus', p3p: 'ant', fu1: 'abo', fu3: 'abit', fu1p: 'abimus', fu3p: 'abunt', im1: 'abam', im3: 'abat', inf: 'are', i: 'a', ip: 'ate', s1: 'em', s3: 'et', s3p: 'ent', ger: 'ans' },
    '2': { p1: 'eo', p2: 'es', p3: 'et', p1p: 'emus', p3p: 'ent', fu1: 'ebo', fu3: 'ebit', fu1p: 'ebimus', fu3p: 'ebunt', im1: 'ebam', im3: 'ebat', inf: 'ere', i: 'e', ip: 'ete', s1: 'eam', s3: 'eat', s3p: 'eant', ger: 'ens' },
    '3': { p1: 'o', p2: 'is', p3: 'it', p1p: 'imus', p3p: 'unt', fu1: 'am', fu3: 'et', fu1p: 'emus', fu3p: 'ent', im1: 'ebam', im3: 'ebat', inf: 'ere', i: 'e', ip: 'ite', s1: 'am', s3: 'at', s3p: 'ant', ger: 'ens' },
    '3i': { p1: 'io', p2: 'is', p3: 'it', p1p: 'imus', p3p: 'iunt', fu1: 'iam', fu3: 'iet', fu1p: 'iemus', fu3p: 'ient', im1: 'iebam', im3: 'iebat', inf: 'ere', i: 'e', ip: 'ite', s1: 'iam', s3: 'iat', s3p: 'iant', ger: 'iens' },
    '4': { p1: 'io', p2: 'is', p3: 'it', p1p: 'imus', p3p: 'iunt', fu1: 'iam', fu3: 'iet', fu1p: 'iemus', fu3p: 'ient', im1: 'iebam', im3: 'iebat', inf: 'ire', i: 'i', ip: 'ite', s1: 'iam', s3: 'iat', s3p: 'iant', ger: 'iens' },
    '1d': { p1: 'or', p3: 'atur', fu1: 'abor', fu3: 'abitur', inf: 'ari', i: 'are', s1: 'er', s3: 'etur' },
    '3d': { p1: 'or', p3: 'itur', fu1: 'ar', fu3: 'etur', inf: 'i', i: 'ere', s1: 'ar', s3: 'atur' },
    '3id': { p1: 'ior', p3: 'itur', fu1: 'iar', fu3: 'ietur', inf: 'i', i: 'ere', s1: 'iar', s3: 'iatur' },
    '4d': { p1: 'ior', p3: 'itur', fu1: 'iar', fu3: 'ietur', inf: 'iri', i: 'ire', s1: 'iar', s3: 'iatur' }
  };
  var PERF = { f1: 'i', f2: 'isti', f3: 'it', f1p: 'imus', f3p: 'erunt' };

  // conjugação do português a partir do infinitivo (verbos regulares; as trocas cobrem os irregulares)
  function ptVerbo(inf, cod, tr) {
    tr = tr || {};
    var k = { p1: 'p1', p3: 'p3', f1: 'f1', f3: 'f3', s1: 's', s3: 's', i: 'i', inf: 'inf', fu1: 'fu1', fu3: 'fu3' }[cod];
    if (k && tr[k]) return cod === 's1' ? 'que eu ' + tr[k] : cod === 's3' ? 'que ' + tr[k] : tr[k];
    var m = /^(.*?)(ar|er|ir|or)$/.exec(inf); if (!m) return inf;
    var r = m[1], t = m[2], a = t === 'ar';
    switch (cod) {
      case 'p1': return r + 'o';
      case 'p2': return r + (a ? 'as' : 'es');
      case 'p3': case 'i': return r + (a ? 'a' : 'e');
      case 'p1p': return inf.slice(0, -1) + 'mos';
      case 'p3p': return r + (a ? 'am' : 'em');
      case 'fu1': return inf + 'ei';
      case 'fu3': return inf + 'á';
      case 'fu1p': return inf + 'emos';
      case 'fu3p': return inf + 'ão';
      case 'f1': return r + (a ? 'ei' : 'i');
      case 'f3': return r + (a ? 'ou' : t === 'er' ? 'eu' : 'iu');
      case 'f1p': return r + (a ? 'amos' : t === 'er' ? 'emos' : 'imos');
      case 'f3p': return r + (a ? 'aram' : t === 'er' ? 'eram' : 'iram');
      case 'im1': case 'im3': return r + (a ? 'ava' : 'ia');
      case 's1': return 'que eu ' + r + (a ? 'e' : 'a');
      case 's3': return 'que ' + r + (a ? 'e' : 'a');
      case 's3p': return 'que ' + r + (a ? 'em' : 'am');
      case 'ip': return r + (a ? 'ai' : t === 'er' ? 'ei' : 'i');
      case 'ger': return r + (a ? 'ando' : t === 'er' ? 'endo' : 'indo');
      default: return inf;
    }
  }
  // o que cada código quer dizer, em português simples
  var DIZ = INGLES ? {
    p1: ['present', 'I'], p2: ['present', 'you'], p3: ['present', 'he or she'], p1p: ['present', 'we'], p3p: ['present', 'they'],
    fu1: ['future', 'I'], fu3: ['future', 'he or she'], fu1p: ['future', 'we'], fu3p: ['future', 'they'],
    f1: ['past (perfect)', 'I'], f2: ['past (perfect)', 'you'], f3: ['past (perfect)', 'he or she'], f1p: ['past (perfect)', 'we'], f3p: ['past (perfect)', 'they'],
    im1: ['past (imperfect)', 'I'], im3: ['past (imperfect)', 'he or she'],
    inf: ['infinitive', ''], i: ['imperative (a command)', 'you'], ip: ['imperative (a command)', 'you all'],
    s1: ['subjunctive (a wish)', 'I'], s3: ['subjunctive (a wish)', 'he or she'], s3p: ['subjunctive (a wish)', 'they'], ger: ['present participle', ''], pp: ['past participle', '']
  } : {
    p1: ['presente', 'eu'], p2: ['presente', 'tu'], p3: ['presente', 'ele ou ela'], p1p: ['presente', 'nós'], p3p: ['presente', 'eles'],
    fu1: ['futuro', 'eu'], fu3: ['futuro', 'ele ou ela'], fu1p: ['futuro', 'nós'], fu3p: ['futuro', 'eles'],
    f1: ['passado (perfeito)', 'eu'], f2: ['passado (perfeito)', 'tu'], f3: ['passado (perfeito)', 'ele ou ela'], f1p: ['passado (perfeito)', 'nós'], f3p: ['passado (perfeito)', 'eles'],
    im1: ['passado (imperfeito)', 'eu'], im3: ['passado (imperfeito)', 'ele ou ela'],
    inf: ['infinitivo', ''], i: ['imperativo (uma ordem)', 'tu'], ip: ['imperativo (uma ordem)', 'vós'],
    s1: ['subjuntivo (um desejo)', 'eu'], s3: ['subjuntivo (um desejo)', 'ele ou ela'], s3p: ['subjuntivo (um desejo)', 'eles'], ger: ['particípio presente', ''], pp: ['particípio passado', '']
  };

  // o sentido na língua da página (no inglês, ptInf é a forma básica, sem o “to”)
  function sentidoVerbo(v, cod, tr) { return INGLES ? enVerbo(VERBOS_EN[v[0]], cod) : ptVerbo(v[4], cod, tr); }
  function infVerbo(v, tr) { return INGLES ? VERBOS_EN[v[0]][0] : tr.inf || v[4]; }
  VERBOS.forEach(function (v) {
    var c = CONJ[v[1]], tr = v[5] || {};
    Object.keys(c).forEach(function (cod) {
      if (!c[cod]) return;
      poe(v[2] + c[cod], { tipo: 'verbo', lema: v[0], cod: cod, pt: sentidoVerbo(v, cod, tr), ptInf: infVerbo(v, tr), dep: /d$/.test(v[1]) });
    });
    if (v[3]) { var pf = v[3].replace(/i$/, ''); Object.keys(PERF).forEach(function (cod) { poe(pf + PERF[cod], { tipo: 'verbo', lema: v[0], cod: cod, pt: sentidoVerbo(v, cod, tr), ptInf: infVerbo(v, tr) }); }); }
  });
  Object.keys(IRREG).forEach(function (lema) {
    var x = IRREG[lema], xe = IRREG_EN[lema];
    x[1].forEach(function (f) { poe(f[0], { tipo: 'verbo', lema: lema, cod: f[1], pt: INGLES ? xe[1][f[0]] : f[2], ptInf: INGLES ? xe[0] : x[0] }); });
  });

  var CASO = INGLES ? { nom: 'nominative (the subject)', gen: 'genitive (“of …”)', dat: 'dative (“to, for …”)', acc: 'accusative (the object)', abl: 'ablative (“with, by, in …”)', voc: 'vocative (calling someone)' } : { nom: 'nominativo (quem faz)', gen: 'genitivo (“de …”)', dat: 'dativo (“para …”)', acc: 'acusativo (o alvo)', abl: 'ablativo (“com, por, em …”)', voc: 'vocativo (chamado)' };
  function decl(nom, gen, gen0) {
    // devolve [[forma, caso, número]] pelas terminações do genitivo
    var f = [], rad;
    function p(x, c, n) { f.push([x, c, n]); }
    if (gen0 === 'fp') { rad = nom.replace(/ae$/, ''); [['ae', 'nom'], ['arum', 'gen'], ['is', 'dat'], ['as', 'acc'], ['is', 'abl']].forEach(function (x) { p(rad + x[0], x[1], 'pl'); }); return f; }
    if (/ae$/.test(gen) && !/arum$/.test(gen)) { rad = gen.slice(0, -2);
      [['a', 'nom'], ['ae', 'gen'], ['ae', 'dat'], ['am', 'acc'], ['a', 'abl']].forEach(function (x) { p(rad + x[0], x[1], 'sg'); });
      [['ae', 'nom'], ['arum', 'gen'], ['is', 'dat'], ['as', 'acc'], ['is', 'abl']].forEach(function (x) { p(rad + x[0], x[1], 'pl'); });
    } else if (/ei$/.test(gen) && /es$/.test(nom)) { rad = gen.slice(0, -2);
      [['es', 'nom'], ['ei', 'gen'], ['ei', 'dat'], ['em', 'acc'], ['e', 'abl']].forEach(function (x) { p(rad + x[0], x[1], 'sg'); });
      [['es', 'nom'], ['erum', 'gen'], ['ebus', 'dat'], ['es', 'acc'], ['ebus', 'abl']].forEach(function (x) { p(rad + x[0], x[1], 'pl'); });
    } else if (/i$/.test(gen) && !/is$/.test(gen)) { rad = gen.slice(0, -1); var neu = gen0 === 'n';
      p(nom, 'nom', 'sg'); p(rad + 'i', 'gen', 'sg'); p(rad + 'o', 'dat', 'sg'); p(neu ? nom : rad + 'um', 'acc', 'sg'); p(rad + 'o', 'abl', 'sg'); if (!neu && /us$/.test(nom)) p(rad + 'e', 'voc', 'sg');
      p(rad + (neu ? 'a' : 'i'), 'nom', 'pl'); p(rad + 'orum', 'gen', 'pl'); p(rad + 'is', 'dat', 'pl'); p(rad + (neu ? 'a' : 'os'), 'acc', 'pl'); p(rad + 'is', 'abl', 'pl');
    } else if (/is$/.test(gen)) { rad = gen.slice(0, -2); var n3 = gen0 === 'n';
      p(nom, 'nom', 'sg'); p(gen, 'gen', 'sg'); p(rad + 'i', 'dat', 'sg'); p(n3 ? nom : rad + 'em', 'acc', 'sg'); p(rad + 'e', 'abl', 'sg');
      if (/^(ignis|finis|mare|vis)$/.test(nom)) p(rad + 'i', 'abl', 'sg');
      p(rad + (n3 ? (nom === 'mare' ? 'ia' : 'a') : 'es'), 'nom', 'pl'); p(rad + 'um', 'gen', 'pl'); p(rad + 'ium', 'gen', 'pl'); p(rad + 'ibus', 'dat', 'pl'); p(rad + (n3 ? (nom === 'mare' ? 'ia' : 'a') : 'es'), 'acc', 'pl'); p(rad + 'ibus', 'abl', 'pl');
      if (nom === 'vis') { p('vim', 'acc', 'sg'); p('vi', 'abl', 'sg'); p('vires', 'nom', 'pl'); }
    }
    return f;
  }
  NOMES.forEach(function (n) {
    var sg = INGLES ? NOMES_EN[n[0]][0] : n[3], pl = INGLES ? NOMES_EN[n[0]][1] : n[4];
    if (n[2] === 'ind') { poe(n[0], { tipo: 'nome', lema: n[0], caso: '', num: 'sg', pt: sg }); return; }
    decl(n[0], n[1], n[2]).forEach(function (x) {
      poe(x[0], { tipo: 'nome', lema: n[0], caso: x[1], num: x[2], pt: x[2] === 'pl' ? pl : sg });
    });
  });
  ADJETIVOS.forEach(function (a) {
    var m = a[0], fe = a[1], ne = a[2], g = a[3], pt = INGLES ? ADJ_EN[a[0]] : a[4];
    var vistos = {};
    function adiciona(lista) { lista.forEach(function (x) { var k = x[0] + x[1] + x[2]; if (vistos[k]) return; vistos[k] = 1; poe(x[0], { tipo: 'adj', lema: m, caso: x[1], num: x[2], pt: pt }); }); }
    if (/i$/.test(g) && !/is$/.test(g) || /ius$/.test(g)) {
      var r = (/ius$/.test(g) ? g.slice(0, -3) : g.slice(0, -1));
      adiciona(decl(m, r + 'i', 'm')); adiciona(decl(fe, r + 'ae', 'f')); adiciona(decl(ne, r + 'i', 'n'));
      if (/ius$/.test(g)) adiciona([[g, 'gen', 'sg'], [r + 'i', 'dat', 'sg']]);
    } else {
      // 3ª declinação (omnis, fortis, sapiens): ablativo em -i e neutro plural em -ia
      var r3 = g.slice(0, -2);
      adiciona(decl(m, g, 'm')); adiciona([[r3 + 'i', 'abl', 'sg'], [r3 + 'ia', 'nom', 'pl'], [r3 + 'ia', 'acc', 'pl'], [r3 + 'ium', 'gen', 'pl'], [r3 + 'ibus', 'abl', 'pl'], [r3 + 'ibus', 'dat', 'pl'], [ne, 'nom', 'sg'], [ne, 'acc', 'sg']]);
    }
  });
  FIXAS.forEach(function (f) { poe(f[0], { tipo: f[1], lema: f[0], pt: INGLES ? FIXAS_EN[f[0]] : f[2], pede: f[3] }); });

  /* ---------------- análise ---------------- */
  function norma(p) { return String(p).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/j/g, 'i').replace(/v/g, 'u'); }
  // o dicionário guarda com u e i; a busca troca v→u e j→i dos dois lados
  var BUSCA = {};
  Object.keys(FORMAS).forEach(function (f) { var k = norma(f); BUSCA[k] = (BUSCA[k] || []).concat(FORMAS[f]); });

  // terminações para palpite quando a palavra não está no dicionário
  var PALPITES = INGLES ? [
    [/abo$/, 'looks like a verb in the future, “I will …” (like Perdurabo)'], [/ebo$/, 'looks like a verb in the future, “I will …”'],
    [/abit$|ebit$/, 'looks like a verb in the future, “he or she will …”'], [/abimus$|ebimus$/, 'looks like a verb in the future, “we will …”'],
    [/(a|e|i)vi$/, 'looks like a verb in the past, “I did …”'], [/(a|e|i)vit$/, 'looks like a verb in the past, “he or she did …”'],
    [/(a|e|i)re$/, 'looks like a verb in the infinitive'], [/(o|io)r$/, 'looks like a verb in the “I …” form'],
    [/tas$|tatis$|tatem$/, 'looks like an abstract noun (like veritas, truth)'], [/orum$|arum$/, 'looks like a plural noun, “of the …”'],
    [/ibus$/, 'looks like a plural noun, “with …” or “to …”'], [/tia$|tiae$/, 'looks like an abstract noun (like sapientia, wisdom)'],
    [/us$|um$/, 'ends like a Latin noun or adjective']
  ] : [
    [/abo$/, 'parece um verbo no futuro, “eu vou …” (como Perdurabo)'], [/ebo$/, 'parece um verbo no futuro, “eu vou …”'],
    [/abit$|ebit$/, 'parece um verbo no futuro, “ele vai …”'], [/abimus$|ebimus$/, 'parece um verbo no futuro, “nós vamos …”'],
    [/(a|e|i)vi$/, 'parece um verbo no passado, “eu fiz …”'], [/(a|e|i)vit$/, 'parece um verbo no passado, “ele fez …”'],
    [/(a|e|i)re$/, 'parece um verbo no infinitivo'], [/(o|io)r$/, 'parece um verbo na forma de “eu …”'],
    [/tas$|tatis$|tatem$/, 'parece um nome abstrato (como veritas, verdade)'], [/orum$|arum$/, 'parece um nome no plural, “dos …” ou “das …”'],
    [/ibus$/, 'parece um nome no plural, “com …” ou “para …”'], [/tia$|tiae$/, 'parece um nome abstrato (como sapientia, sabedoria)'],
    [/us$|um$/, 'termina como um nome ou adjetivo latino']
  ];
  function analisaPalavra(p) {
    var k = norma(p);
    var a = BUSCA[k];
    if (a) return { palavra: p, conhecida: true, opcoes: a };
    for (var i = 0; i < PALPITES.length; i++) if (PALPITES[i][0].test(k)) return { palavra: p, conhecida: false, palpite: PALPITES[i][1] };
    return { palavra: p, conhecida: false };
  }
  // escolhe a análise mais provável de cada palavra pelo vizinho (preposição pede um caso; verbo é preferido no fim)
  function escolhe(res, eu) {
    var so = res.length === 1;
    res.forEach(function (r, i) {
      if (!r.conhecida) return;
      var op = r.opcoes.slice(), ant = res[i - 1] && res[i - 1].conhecida && res[i - 1].escolha;
      if (ant && ant.tipo === 'prep') {
        var pede = ant.pede || 'acc|abl';
        var bate = op.filter(function (o) { return (o.tipo === 'nome' || o.tipo === 'adj') && pede.indexOf(o.caso) >= 0; });
        if (bate.length) op = bate;
      }
      // depois de um nome, a forma de genitivo (“de …”) é a mais provável: Vi Veri, Causa Scientiae
      var gen = ant && ant.tipo === 'nome' && ant.caso !== 'gen' && op.some(function (o) { return o.tipo === 'nome' && o.caso === 'gen'; });
      // ordem de preferência: verbos no futuro, passado e desejo; depois nomes; o presente de “eu” perde para um nome
      // (Sapienti Dono Data), a não ser que o mote seja uma palavra só (Vivo)
      var ORD = { fu1: 1, f1: 3, s3: 4, i: 5, fu3: 6, p3: 7, inf: 8, p1: so ? 2 : 12.5 };
      op.sort(function (x, y) {
        function peso(o) {
          if (o.tipo === 'verbo') return ORD[o.cod] || 9;
          if (o.tipo === 'prep' || o.tipo === 'conj' || o.tipo === 'adv' || o.tipo === 'pron') return 0;
          if (gen && o.tipo === 'nome' && o.caso === 'gen') return 9.5;
          return 10 + ((eu ? ['acc', 'nom'] : ['nom', 'acc']).concat(['abl', 'gen', 'dat', 'voc', '']).indexOf(o.caso)) + (o.tipo === 'adj' ? .2 : 0);
        }
        return peso(x) - peso(y);
      });
      r.escolha = op[0];
      // a mesma forma pode ser mais de uma coisa (ex.: -am é futuro ou subjuntivo)
      r.outras = op.slice(1).filter(function (o) { return o.tipo === op[0].tipo && o.lema === op[0].lema && (o.cod || o.caso) !== (op[0].cod || op[0].caso); });
    });
    // com um verbo de “eu” (Omnia Vincam), o nome não é quem faz: a forma igual no nominativo e no acusativo é o alvo
    // (menos com sum e fio, que pedem o nominativo: Ego sum Lux)
    if (!eu && res.some(function (r) { return r.conhecida && r.escolha.tipo === 'verbo' && /1$/.test(r.escolha.cod) && r.escolha.lema !== 'sum' && r.escolha.lema !== 'fio'; })) return escolhe(res, true);
    return res;
  }
  function descreve(o) {
    if (!o) return '';
    if (INGLES) {
      if (o.tipo === 'verbo') { var de = DIZ[o.cod] || ['', '']; return 'verb ' + o.lema + ' (to ' + o.ptInf + '): ' + de[0] + (de[1] ? ', ' + de[1] : '') + (o.dep ? ' (passive form, active meaning)' : ''); }
      if (o.tipo === 'nome' || o.tipo === 'adj') return (o.tipo === 'adj' ? 'adjective ' : 'noun ') + o.lema + (o.caso ? ': ' + (CASO[o.caso] || o.caso) + (o.num === 'pl' ? ', plural' : '') : '');
      return { prep: 'preposition', conj: 'conjunction', adv: 'adverb', pron: 'pronoun' }[o.tipo] || '';
    }
    if (o.tipo === 'verbo') { var d = DIZ[o.cod] || ['', '']; return 'verbo ' + o.lema + ' (' + o.ptInf + '): ' + d[0] + (d[1] ? ', ' + d[1] : '') + (o.dep ? ' (forma passiva, sentido ativo)' : ''); }
    if (o.tipo === 'nome' || o.tipo === 'adj') return (o.tipo === 'adj' ? 'adjetivo ' : 'nome ') + o.lema + (o.caso ? ': ' + (CASO[o.caso] || o.caso) + (o.num === 'pl' ? ', plural' : '') : '');
    return { prep: 'preposição', conj: 'conjunção', adv: 'advérbio', pron: 'pronome' }[o.tipo] || '';
  }
  function glosa(o, ant, prox) {
    if (!o) return '';
    // in e sub mudam de sentido com o caso: in + ablativo = em; in + acusativo = para dentro de
    if (o.tipo === 'prep' && (o.lema === 'in' || o.lema === 'sub')) {
      var c = prox && prox.caso;
      if (o.lema === 'in') return c === 'acc' ? (INGLES ? 'into' : 'para dentro de') : (INGLES ? 'in' : 'em');
      return c === 'acc' ? (INGLES ? 'to beneath' : 'para baixo de') : (INGLES ? 'under' : 'sob');
    }
    if (o.tipo === 'nome' || o.tipo === 'adj') {
      if (ant && ant.tipo === 'prep') return o.pt;
      if (o.caso === 'gen') return (INGLES ? 'of ' : 'de ') + o.pt;
      if (o.caso === 'dat') return (INGLES ? 'to ' : 'para ') + o.pt;
      return o.pt;
    }
    return o.pt;
  }
  function analisa(txt) {
    var palavras = String(txt).replace(/[^A-Za-zÀ-ÿ'’\s-]/g, ' ').split(/[\s-]+/).filter(Boolean).map(function (p) { return p.replace(/^['’]+|['’]+$/g, ''); }).filter(Boolean);
    var res = escolhe(palavras.map(analisaPalavra));
    var conhecidas = res.filter(function (r) { return r.conhecida; }).length;
    var glosas = res.map(function (r, i) { return r.conhecida ? glosa(r.escolha, res[i - 1] && res[i - 1].escolha, res[i + 1] && res[i + 1].escolha) : '[' + r.palavra + ']'; });
    return { palavras: res, conhecidas: conhecidas, total: res.length, leitura: glosas.join(' '), descreve: descreve };
  }

  // marcas de outras línguas, para não ler português ou inglês como latim
  var PT = ['o', 'os', 'as', 'um', 'uma', 'do', 'da', 'dos', 'das', 'no', 'na', 'nos', 'nas', 'que', 'eu', 'tu', 'ele', 'ela', 'nós', 'meu', 'minha', 'seu', 'sua', 'para', 'pela', 'pelo', 'com', 'sem', 'tudo', 'todo', 'toda', 'luz', 'vida', 'verdade', 'vontade', 'amor', 'sempre', 'nunca', 'até', 'é', 'sou', 'serei', 'vou', 'quero', 'fogo', 'estrela', 'caminho', 'força', 'sabedoria', 'silêncio', 'não', 'mas', 'ou', 'em', 'por'];
  var EN = ['the', 'of', 'and', 'to', 'i', 'will', 'shall', 'my', 'is', 'be', 'light', 'love', 'truth', 'will', 'all', 'through', 'by', 'from', 'with', 'without', 'into', 'know', 'am', 'are', 'star', 'fire', 'way', 'power', 'life', 'death', 'never', 'always', 'for'];
  // no site em inglês, mais palavras comuns de motes em inglês, para não dizer “língua não reconhecida” a quem escreve freedom ou silence
  if (INGLES) EN = EN.concat(['freedom', 'liberty', 'wisdom', 'silence', 'peace', 'faith', 'hope', 'courage', 'victory', 'knowledge', 'darkness', 'strength', 'beauty', 'soul', 'heart', 'mind', 'god', 'spirit', 'work', 'word', 'sun', 'moon', 'night', 'day', 'endure', 'conquer', 'seek', 'rise', 'dare', 'eternal', 'stars', 'perseverance', 'mystery', 'magick']);
  function marcas(txt) {
    var ws = String(txt).toLowerCase().split(/[^a-zà-ÿ]+/).filter(Boolean), pt = 0, en = 0;
    ws.forEach(function (w) {
      if (PT.indexOf(w) >= 0 || /[ãõçâêôáéíóú]/.test(w) || /(ção|ções|mente|rei|ará|arei|erei|irei|ndo)$/.test(w)) pt++;
      if (EN.indexOf(w) >= 0 || /(ing|ness|ship|tion)$/.test(w)) en++;
    });
    return { pt: pt, en: en, total: ws.length };
  }

  // o caminho de volta, para a ajuda a escolher um mote: a forma latina de um verbo (pelo código, como fu1)
  // ou de um nome (pelo caso e pelo número), com o português do dicionário
  function forma(lema, cod, num) {
    var ks = Object.keys(FORMAS);
    for (var i = 0; i < ks.length; i++) {
      var a = FORMAS[ks[i]];
      for (var j = 0; j < a.length; j++) {
        var o = a[j];
        if (o.lema !== lema) continue;
        if (o.tipo === 'verbo' && o.cod === cod) return { latim: ks[i], pt: o.pt, o: o };
        if ((o.tipo === 'nome' || o.tipo === 'adj') && o.caso === cod && o.num === (num || 'sg')) return { latim: ks[i], pt: o.pt, o: o };
      }
    }
    return null;
  }

  window.MoteLatim = { analisa: analisa, analisaPalavra: analisaPalavra, marcas: marcas, norma: norma, DIZ: DIZ, forma: forma };
})();
