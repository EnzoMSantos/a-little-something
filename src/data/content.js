// Every word of the book lives here. "♡" is drawn as a small painted heart.
export const content = {
  opening: {
    title: ['A little something', 'for you.'],
    subtitle: 'Just a tiny place to make your day a little sweeter.',
    button: 'open your little gift ♡',
    music: 'a little music?',
  },
  garden: { title: 'The Little Garden' },
  cats: {
    title: 'Chimia & Chinoca',
    chimia: 'Chimia says you deserve extra cuddles today.',
    chinoca: 'Chinoca has reviewed your situation and decided not to participate.',
  },
  door: { title: 'The Secret Little Bakery' },
  bakery: {
    first: 'For the sweetest girl, on days that need a little extra sweetness.',
    second: "Unfortunately, I haven't figured out how to send real sweets through the internet yet. I'm working on it.",
  },
  letter: {
    paragraphs: [
      'Oi, coisinha.',
      'Sei que nem todos os dias são fáceis, então quis deixar um pedacinho de carinho esperando por você aqui.',
      'Espero que esse pequeno mundinho consiga arrancar pelo menos um sorrisinho seu.',
      'Você merece coisas bonitas, dias tranquilos, muitos docinhos e todo carinho do mundo.',
      'Um beijinho. ♡',
    ],
    footer: 'Made with a little extra care, just for you. ♡',
  },
};

// How long each page rests before turning by itself (ms). She can also turn it with a tap or a swipe.
export const pace = { garden: 17000, cats: 14000, bakery: 13000 };
