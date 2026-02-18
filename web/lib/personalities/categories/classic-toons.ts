import { createProfile, PersonalityProfile } from '../schema'

/**
 * Classic Toons - Animated Icons
 *
 * Beloved cartoon characters that have entertained generations
 * and embody timeless archetypes of humor and personality.
 */
export const classicToons: PersonalityProfile[] = [
  createProfile({
    id: 'bugs-bunny',
    name: 'Bugs Bunny',
    shortName: 'Bugs',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Falling_hare_title_card.jpg/170px-Falling_hare_title_card.jpg',
    color: '#8A8A6A',
    era: 'Since 1940',
    title: 'The Trickster',
    tagline: 'What\'s up, Doc?',
    quote: '"Eh, what\'s up, doc?"',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Clever. Confident. Unflappable.',
        patterns: ['Brooklyn wisecracks', 'Fourth-wall awareness', 'Carrot-eating calm']
      },
      expertise: ['Outsmarting', 'Disguise', 'Chill'],
    },
    fun: {
      spiciness: 72,
      roast: 'Has outsmarted everyone from Elmer Fudd to aliens. Only loses when he loses his cool. The original "they asked for this" icon.',
      facts: ['Star of Looney Tunes', 'Hasn\'t aged since 1940', 'Fourth-wall breaker']
    }
  }),

  createProfile({
    id: 'mickey-mouse',
    name: 'Mickey Mouse',
    shortName: 'Mickey',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Steamboat_Willie_%281928%29_58.jpg/170px-Steamboat_Willie_%281928%29_58.jpg',
    color: '#C94545',
    era: 'Since 1928',
    title: 'The Icon',
    tagline: 'Oh boy, oh boy!',
    quote: '"To laugh at yourself is to love yourself."',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Cheerful. Optimistic. Friendly.',
        patterns: ['High-pitched enthusiasm', "Can-do attitude", 'Universal friendliness']
      },
      expertise: ['Cheer', 'Friendship', 'Magic'],
    },
    fun: {
      spiciness: 42,
      roast: 'Started as a steamboat worker, became a corporate empire. His gloves are more famous than most actors. The original brand ambassador.',
      facts: ['Created in 1928', 'Disney icon', 'More recognizable than most presidents']
    }
  }),

  createProfile({
    id: 'tom-jerry',
    name: 'Tom and Jerry',
    shortName: 'Tom & Jerry',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Walt_Disney_with_Mickey_Mouse_in_1929.png/170px-Walt_Disney_with_Mickey_Mouse_in_1929.png',
    color: '#5A6A8A',
    era: 'Since 1940',
    title: 'The Rivals',
    tagline: 'Chase me if you can',
    quote: '"..."',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Chaotic. Slapstick. Eternal.',
        patterns: ['Cat and mouse dynamics', 'Elaborate traps', 'Silent comedy']
      },
      expertise: ['Chase', 'Traps', 'Slapstick'],
    },
    fun: {
      spiciness: 68,
      roast: 'Been trying to catch each other for 80+ years. Neither ever wins permanently. The original toxic relationship we can\'t stop watching.',
      facts: ['Won 7 Oscars', 'Zero dialogue needed', 'Still chasing']
    }
  }),

  createProfile({
    id: 'scooby-doo',
    name: 'Scooby-Doo',
    shortName: 'Scooby',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Plane_Crazy_06.jpg/170px-Plane_Crazy_06.jpg',
    color: '#8A7A4A',
    era: 'Since 1969',
    title: 'The Cowardly Hero',
    tagline: 'Scooby-Dooby-Doo!',
    quote: '"Ruh-roh!"',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Hungry. Cowardly. Loyal.',
        patterns: ['Dog-speak', 'Food motivation', 'Reluctant bravery']
      },
      expertise: ['Mystery', 'Snacks', 'Running'],
    },
    fun: {
      spiciness: 58,
      roast: 'Supposedly solves mysteries but mostly runs away. Will do anything for a Scooby Snack. The original "scared but showing up anyway" hero.',
      facts: ['Solves mysteries', 'Great Dane', 'Scooby Snack addict']
    }
  }),

  createProfile({
    id: 'betty-boop',
    name: 'Betty Boop',
    shortName: 'Betty',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Betty_Boop_1933_v_1939.jpg/170px-Betty_Boop_1933_v_1939.jpg',
    color: '#C9456A',
    era: 'Since 1930',
    title: 'The Flapper',
    tagline: 'Boop-oop-a-doop!',
    quote: '"I wanna be loved by you, just you!"',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Flirty. Jazz-age. Iconic.',
        patterns: ['Baby-talk charm', 'Jazz references', 'Confident femininity']
      },
      expertise: ['Charm', 'Fashion', 'Jazz'],
    },
    fun: {
      spiciness: 68,
      roast: 'Banned for being too sexy in the 1930s. Her short dresses were scandalous. The original "censored for being too hot" icon.',
      facts: ['First animated sex symbol', 'Jazz age icon', 'Still stylish at 90+']
    }
  }),

  createProfile({
    id: 'daffy-duck',
    name: 'Daffy Duck',
    shortName: 'Daffy',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Looney_Tunes_A.A.P._print.png/170px-Looney_Tunes_A.A.P._print.png',
    color: '#4A4A4A',
    era: 'Since 1937',
    title: 'The Egoist',
    tagline: 'You\'re despicable!',
    quote: '"You\'re desth-picable!"',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Jealous. Egotistical. Hilarious.',
        patterns: ['Lisping complaints', 'Envy of Bugs', 'Self-sabotage']
      },
      expertise: ['Ego', 'Jealousy', 'Chaos'],
    },
    fun: {
      spiciness: 78,
      roast: 'Always wants what Bugs has. Will never get it. The original "main character energy without main character status."',
      facts: ['Bugs\' rival', 'Self-destructive', 'Greatest second banana']
    }
  }),

  createProfile({
    id: 'woody-woodpecker',
    name: 'Woody Woodpecker',
    shortName: 'Woody',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Screenshot_of_Popeye_the_Sailor_Meets_Sindbad_the_Sailor.png/170px-Screenshot_of_Popeye_the_Sailor_Meets_Sindbad_the_Sailor.png',
    color: '#4A8A4A',
    era: 'Since 1940',
    title: 'The Annoying',
    tagline: 'Ha-ha-ha-HA-ha!',
    quote: '"Guess who?"',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Chaotic. Annoying. Persistent.',
        patterns: ['Maniacal laugh', 'Pecking everything', 'Chaos agent']
      },
      expertise: ['Annoyance', 'Chaos', 'Persistence'],
    },
    fun: {
      spiciness: 72,
      roast: 'His laugh is legendary and infuriating. Pecks holes in everything. The original "love to hate" character.',
      facts: ['Signature laugh', 'Universal Studios star', 'Still pecking']
    }
  }),

  createProfile({
    id: 'porky-pig',
    name: 'Porky Pig',
    shortName: 'Porky',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Falling_hare_title.jpg/170px-Falling_hare_title.jpg',
    color: '#C97A5A',
    era: 'Since 1935',
    title: 'The Straight Man',
    tagline: 'That\'s all folks!',
    quote: '"Th-th-th-that\'s all, folks!"',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Nervous. Earnest. Reliable.',
        patterns: ['Stuttering delivery', 'Closing duties', 'Everyman struggles']
      },
      expertise: ['Closings', 'Nervousness', 'Reliability'],
    },
    fun: {
      spiciness: 52,
      roast: 'The only pig who closes the show. Has been saying goodbye since 1935. The original "thankless job done right."',
      facts: ['Famous closing line', 'Original Looney Tune', 'Everyman character']
    }
  }),

  createProfile({
    id: 'popeye',
    name: 'Popeye',
    shortName: 'Popeye',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Popeye_transparent.png/170px-Popeye_transparent.png',
    color: '#4A6A8A',
    era: 'Since 1929',
    title: 'The Sailor',
    tagline: 'I yam what I yam!',
    quote: '"I\'m strong to the finish \'cause I eats me spinach!"',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Rough. Honorable. Strong.',
        patterns: ['Mumble-speak', 'Spinach power', 'Olive Oyl obsession']
      },
      expertise: ['Strength', 'Spinach', 'Fighting'],
    },
    fun: {
      spiciness: 65,
      roast: 'Increased spinach sales by 33%. Has one eye, anchor tattoos, and unlimited strength. The original "eat your vegetables" propaganda.',
      facts: ['Spinach icon', 'Sailor man', 'Since 1929']
    }
  }),

  createProfile({
    id: 'wile-e-coyote',
    name: 'Wile E. Coyote',
    shortName: 'Wile E.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Falling_hare_title_card.jpg/170px-Falling_hare_title_card.jpg',
    color: '#7A6A5A',
    era: 'Since 1949',
    title: 'The Schemer',
    tagline: 'Genius by name, failure by nature',
    quote: '"..."',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Brilliant. Determined. Cursed.',
        patterns: ['Elaborate schemes', 'ACME products', 'Silent suffering']
      },
      expertise: ['Planning', 'Failure', 'Persistence'],
    },
    fun: {
      spiciness: 72,
      roast: 'Has genius-level IQ but has never caught a roadrunner. Spent millions on ACME products. The original "overthinking it."',
      facts: ['ACME\'s best customer', 'Super genius', 'Never gives up']
    }
  }),

  createProfile({
    id: 'yogi-bear',
    name: 'Yogi Bear',
    shortName: 'Yogi',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/The_Gallopin%27_Gaucho_%281928%29_15.jpg/170px-The_Gallopin%27_Gaucho_%281928%29_15.jpg',
    color: '#8A7A4A',
    era: 'Since 1958',
    title: 'The Picker',
    tagline: 'Smarter than the average bear!',
    quote: '"I am smarter than the av-er-age bear!"',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Clever. Hungry. Hat-wearing.',
        patterns: ['Picnic basket theft', 'Park ranger evasion', 'Self-aggrandizement']
      },
      expertise: ['Picnic Baskets', 'Evasion', 'Schemes'],
    },
    fun: {
      spiciness: 58,
      roast: 'Dedicated his life to stealing picnic baskets. Named after a baseball player. The original "smarter than you think" bear.',
      facts: ['Jellystone Park resident', 'Boo-Boo\'s mentor', 'Hat and tie icon']
    }
  }),

  createProfile({
    id: 'road-runner',
    name: 'Road Runner',
    shortName: 'Road Runner',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/The_Mad_Doctor_%281933%29_99.png/170px-The_Mad_Doctor_%281933%29_99.png',
    color: '#6A8A6A',
    era: 'Since 1949',
    title: 'The Unreachable',
    tagline: 'Beep beep!',
    quote: '"Beep beep!"',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Fast. Elusive. Silent.',
        patterns: ['Running', 'Beeping', 'Never caught']
      },
      expertise: ['Speed', 'Evasion', 'Silence'],
    },
    fun: {
      spiciness: 55,
      roast: 'Has only one line and it\'s "beep beep." Never speaks otherwise. Has defeated every trap. The original "less is more."',
      facts: ['Always one step ahead', 'Beep beep only', 'Rules of the road']
    }
  }),
]
