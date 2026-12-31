// Todas as palavras do livrinho moram aqui. "♡" vira um coraçãozinho pintado.
export const content = {
  opening: {
    title: ['Uma coisinha', 'pra você.'],
    subtitle: 'Um cantinho pequenininho pra deixar o seu dia mais doce.',
    button: 'abrir seu presentinho ♡',
    music: 'uma musiquinha?',
  },
  garden: { title: 'O Pequeno Jardim', hint: 'pode tocar em tudo por aqui ♡', burrow: 'já é hora do segundo café?' },
  moon: ['a lua chegou mais cedo', 'veio só te ver', 'boa noite, lua ♡'],
  cats: {
    title: 'Chinoca & Chimia',
    hint: 'faz carinho na Chinoca ♡',
    chinoca: 'A Chinoca disse que hoje você merece carinho em dobro.',
    chimia: 'A Chimia analisou a sua situação e decidiu não participar.',
    secret: 'Tá bom… a Chimia gostou um pouquinho. Mas não conta pra ninguém.',
    purr: ['prrr…', 'miau ♡', 'prrrr…', 'mais!', 'ronrom…'],
    grumpy: ['hmpf.', 'não.', 'tsc.', 'de novo?'],
    ring: 'meu… precioso.',
    petChinoca: 'Fazer carinho na Chinoca', petChimia: 'Tentar fazer carinho na Chimia',
  },
  door: { title: 'A Confeitaria Secreta', knock: 'toc toc', runes: ['diga “amiga”', 'e entre'] },
  bakery: {
    first: 'Pra menina mais doce, nos dias que pedem um pouquinho mais de doçura.',
    second: 'Infelizmente, ainda não descobri como mandar docinhos de verdade pela internet. Mas estou trabalhando nisso.',
    bread: ['pão de viagem élfico', 'um pedacinho dura o dia todo'],
    cake: ['nham!', 'hmmm…', 'só mais um pedacinho', 'que delícia'],
  },
  letter: {
    paragraphs: [
      'Oi, coisinha.',
      'Sei que nem todos os dias são fáceis, então quis deixar um pedacinho de carinho esperando por você aqui.',
      'Espero que esse pequeno mundinho consiga arrancar pelo menos um sorrisinho seu.',
      'Você merece coisas bonitas, dias tranquilos, muitos docinhos e todo carinho do mundo.',
      'Um beijinho. ♡',
    ],
    kiss: 'mua!',
    footer: 'Feito com um carinho a mais, só pra você. ♡',
  },
  ui: { turn: 'Virar a página', play: 'Tocar música', pause: 'Pausar música' },
};

// Quanto tempo (ms) cada página descansa antes de virar sozinha. Se ela estiver brincando, a página espera.
export const pace = { garden: 22000, cats: 16000, bakery: 18000 };
