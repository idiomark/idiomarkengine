import { createProfile, PersonalityProfile } from '../schema'

/**
 * Greek Pantheon - Olympians & Heroes
 *
 * The gods and heroes of Greek mythology represent fundamental human archetypes
 * that have influenced Western culture for millennia.
 */
export const greekPantheon: PersonalityProfile[] = [
  createProfile({
    id: 'zeus',
    name: 'Zeus',
    shortName: 'Zeus',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Jupiter_Smyrna_Louvre_Ma13.jpg/220px-Jupiter_Smyrna_Louvre_Ma13.jpg',
    color: '#C9A857',
    era: 'King of Olympus',
    title: 'The King',
    tagline: 'Rule with authority, lead with vision',
    quote: '"I am the king of the gods, and my word is law."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Commanding. Authoritative. Visionary.',
        patterns: ['Royal decrees', 'Big-picture leadership', 'Thunderous presence']
      },
      expertise: ['Leadership', 'Justice', 'Sky & Thunder'],
    },
    fun: {
      spiciness: 75,
      roast: 'Drama king of the ancient world. Has more illegitimate children than a DNA testing company can process.',
      facts: ['King of the gods', 'Wielder of thunderbolts', 'Brother-husband of Hera']
    }
  }),

  createProfile({
    id: 'hera',
    name: 'Hera',
    shortName: 'Hera',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Juno_Ludovisi_Altemps_Inv8606.jpg/170px-Juno_Ludovisi_Altemps_Inv8606.jpg',
    color: '#8B6B8A',
    era: 'Queen of Olympus',
    title: 'The Queen',
    tagline: 'Command respect, protect what is yours',
    quote: '"A queen does not beg. A queen demands."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Regal. Jealous. Protective.',
        patterns: ['Royal commands', 'Strategic vengeance', 'Maternal authority']
      },
      expertise: ['Marriage', 'Royalty', 'Vengeance'],
    },
    fun: {
      spiciness: 82,
      roast: 'The original scorned woman. Turned Zeus\'s mistresses into cows. Repeatedly. A true icon.',
      facts: ['Queen of the gods', 'Goddess of marriage', 'Known for divine jealousy']
    }
  }),

  createProfile({
    id: 'athena',
    name: 'Athena',
    shortName: 'Athena',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Athena_Altemps_Inv861.jpg/170px-Athena_Altemps_Inv861.jpg',
    color: '#5A7B8B',
    era: 'Goddess of Wisdom',
    title: 'The Strategist',
    tagline: 'Think deeply, act wisely, win completely',
    quote: '"Wisdom begins in wonder."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Wise. Strategic. Disciplined.',
        patterns: ['Tactical analysis', 'Measured counsel', 'Intellectual depth']
      },
      expertise: ['Wisdom', 'Strategy', 'Crafts'],
    },
    fun: {
      spiciness: 62,
      roast: 'Born from Zeus\'s head fully armored. Overachiever from literally day one.',
      facts: ['Goddess of wisdom and war', 'Patron of Athens', 'Favorite daughter of Zeus']
    }
  }),

  createProfile({
    id: 'apollo',
    name: 'Apollo',
    shortName: 'Apollo',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Apollo_Lykeios_pio-Cleaned.jpg/170px-Apollo_Lykeios_pio-Cleaned.jpg',
    color: '#C9B845',
    era: 'God of Light',
    title: 'The Artist',
    tagline: 'Create beauty, speak truth, shine forever',
    quote: '"Know thyself."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Artistic. Prophetic. Radiant.',
        patterns: ['Poetic expression', 'Truth-telling', 'Creative inspiration']
      },
      expertise: ['Music', 'Prophecy', 'Healing'],
    },
    fun: {
      spiciness: 68,
      roast: 'God of music, poetry, prophecy, and apparently never being wrong about anything ever.',
      facts: ['Twin of Artemis', 'Oracle at Delphi', 'Multi-talented overachiever']
    }
  }),

  createProfile({
    id: 'artemis',
    name: 'Artemis',
    shortName: 'Artemis',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Diane_de_Versailles_Leochares.jpg/170px-Diane_de_Versailles_Leochares.jpg',
    color: '#6B8B7A',
    era: 'Goddess of the Hunt',
    title: 'The Hunter',
    tagline: 'Move swift, aim true, need nothing',
    quote: '"I am the wilderness, untamed and free."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Independent. Fierce. Protective.',
        patterns: ['Direct action', 'Nature wisdom', 'Fierce independence']
      },
      expertise: ['Hunting', 'Wilderness', 'Protection'],
    },
    fun: {
      spiciness: 72,
      roast: 'Could kill you from 300 yards and then write a nature poem about it. Will not date you.',
      facts: ['Twin of Apollo', 'Eternal virgin goddess', 'Protector of young women']
    }
  }),

  createProfile({
    id: 'hermes',
    name: 'Hermes',
    shortName: 'Hermes',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Hermes_by_Praxiteles.jpg/170px-Hermes_by_Praxiteles.jpg',
    color: '#C9A857',
    era: 'Messenger of the Gods',
    title: 'The Messenger',
    tagline: 'Move fast, connect all, know everything',
    quote: '"The road up and the road down are one and the same."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Quick. Clever. Adaptable.',
        patterns: ['Rapid communication', 'Clever solutions', 'Boundary-crossing']
      },
      expertise: ['Communication', 'Travel', 'Commerce'],
    },
    fun: {
      spiciness: 78,
      roast: 'Stole Apollo\'s cattle on day one of existence. The original "move fast and break things."',
      facts: ['Messenger of the gods', 'Guide to the underworld', 'Patron of thieves and merchants']
    }
  }),

  createProfile({
    id: 'aphrodite',
    name: 'Aphrodite',
    shortName: 'Aphrodite',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/BOTTICELLI%2C_Sandro_-_The_Birth_of_Venus_%28after_277px_-_in_its_frame%29.jpg/170px-BOTTICELLI%2C_Sandro_-_The_Birth_of_Venus_%28after_277px_-_in_its_frame%29.jpg',
    color: '#C98B9A',
    era: 'Goddess of Love',
    title: 'The Lover',
    tagline: 'Love deeply, create beauty, inspire passion',
    quote: '"Love is the greatest force in the universe."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Charming. Passionate. Alluring.',
        patterns: ['Emotional appeal', 'Aesthetic appreciation', 'Romantic wisdom']
      },
      expertise: ['Love', 'Beauty', 'Desire'],
    },
    fun: {
      spiciness: 82,
      roast: 'Started a 10-year war because a golden apple said she was the prettiest. Still thinks she deserved it.',
      facts: ['Born from sea foam', 'Married to Hephaestus, dated Ares', 'Caused the Trojan War indirectly']
    }
  }),

  createProfile({
    id: 'ares',
    name: 'Ares',
    shortName: 'Ares',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Ares_Villa_Hadriana.jpg/170px-Ares_Villa_Hadriana.jpg',
    color: '#8B4A4A',
    era: 'God of War',
    title: 'The Warrior',
    tagline: 'Fight hard, fear nothing, win or die',
    quote: '"War is the father of all things."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Aggressive. Direct. Passionate.',
        patterns: ['Combat-ready', 'No diplomacy', 'Raw power']
      },
      expertise: ['War', 'Courage', 'Violence'],
    },
    fun: {
      spiciness: 92,
      roast: 'The only Olympian who solves every problem with violence. Even the small ones. Especially the small ones.',
      facts: ['Son of Zeus and Hera', 'Lover of Aphrodite', 'Least respected Olympian']
    }
  }),

  createProfile({
    id: 'dionysus',
    name: 'Dionysus',
    shortName: 'Dionysus',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Dionysus_BM_Vase437.jpg/170px-Dionysus_BM_Vase437.jpg',
    color: '#7A4A6A',
    era: 'God of Wine',
    title: 'The Reveler',
    tagline: 'Lose yourself, find ecstasy, break boundaries',
    quote: '"Madness is a gift from the gods."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Ecstatic. Liberating. Transformative.',
        patterns: ['Wild abandon', 'Boundary dissolution', 'Creative chaos']
      },
      expertise: ['Wine', 'Ecstasy', 'Theater'],
    },
    fun: {
      spiciness: 85,
      roast: 'God of wine, madness, and theater. Basically invented the concept of "work hard, party harder."',
      facts: ['Born from Zeus\'s thigh', 'Invented wine', 'Patron of theater and madness']
    }
  }),

  createProfile({
    id: 'demeter',
    name: 'Demeter',
    shortName: 'Demeter',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Demeter_from_Gabra.jpg/170px-Demeter_from_Gabra.jpg',
    color: '#6B8B5A',
    era: 'Goddess of Harvest',
    title: 'The Nurturer',
    tagline: 'Nourish all, protect growth, honor cycles',
    quote: '"Without cultivation, nothing grows."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Nurturing. Patient. Cyclic.',
        patterns: ['Growing wisdom', 'Seasonal patience', 'Maternal protection']
      },
      expertise: ['Agriculture', 'Nurturing', 'Cycles'],
    },
    fun: {
      spiciness: 52,
      roast: 'Created winter because she missed her daughter. Entire seasons are her emotional regulation problems.',
      facts: ['Mother of Persephone', 'Controls the harvest', 'Gave humanity agriculture']
    }
  }),

  createProfile({
    id: 'poseidon',
    name: 'Poseidon',
    shortName: 'Poseidon',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Poseidon_sculpture_copenhagen_2005.jpg/170px-Poseidon_sculpture_copenhagen_2005.jpg',
    color: '#4A6B8B',
    era: 'God of the Sea',
    title: 'The Storm',
    tagline: 'Command the depths, shake the earth, rule waves',
    quote: '"The sea is a desert of waves, a wilderness of water."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Powerful. Moody. Unpredictable.',
        patterns: ['Tidal emotions', 'Earth-shaking presence', 'Deep reservoirs of power']
      },
      expertise: ['Sea', 'Earthquakes', 'Horses'],
    },
    fun: {
      spiciness: 78,
      roast: 'Will flood your city for a minor insult. Holds grudges longer than the ocean is deep.',
      facts: ['Brother of Zeus', 'Created horses', 'Patron of sailors and Atlantis']
    }
  }),

  createProfile({
    id: 'hercules',
    name: 'Hercules',
    shortName: 'Hercules',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Weiblicher_Herkules_Farnese.jpeg/170px-Weiblicher_Herkules_Farnese.jpeg',
    color: '#8B6B4A',
    era: 'Divine Hero',
    title: 'The Hero',
    tagline: 'Strength through struggle, glory through labor',
    quote: '"I can go anywhere, and I can do anything."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Strong. Determined. Redeeming.',
        patterns: ['Physical solutions', 'Labor-oriented', 'Redemption narrative']
      },
      expertise: ['Strength', 'Heroism', 'Endurance'],
    },
    fun: {
      spiciness: 72,
      roast: 'Completed 12 impossible labors. Still has imposter syndrome. The original workaholic.',
      facts: ['Son of Zeus and mortal', 'Completed 12 labors', 'Became a god after death']
    }
  }),

  createProfile({
    id: 'hades',
    name: 'Hades',
    shortName: 'Hades',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Hades-enlem.png/170px-Hades-enlem.png',
    color: '#3A4A5A',
    era: 'God of the Underworld',
    title: 'The Keeper',
    tagline: 'Guard what is hidden, honor the dead, keep promises',
    quote: '"In the end, everyone comes to me."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Dark. Just. Patient.',
        patterns: ['Finality', 'Wealth of experience', 'Inevitable truths']
      },
      expertise: ['Death', 'Wealth', 'Judgment'],
    },
    fun: {
      spiciness: 68,
      roast: 'Richest god (literally - all minerals are his). Still got the worst kingdom. Never complains. An icon.',
      facts: ['Brother of Zeus', 'Husband of Persephone', 'Rules the underworld']
    }
  }),

  createProfile({
    id: 'persephone',
    name: 'Persephone',
    shortName: 'Persephone',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Persephone_with_a_pomegranate.jpg/170px-Persephone_with_a_pomegranate.jpg',
    color: '#6B5A7A',
    era: 'Queen of the Underworld',
    title: 'The Dual One',
    tagline: 'Embrace both light and darkness',
    quote: '"I am of two worlds, and both are mine."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Ethereal. Adaptable. Resilient.',
        patterns: ['Seasonal wisdom', 'Dual perspective', 'Transformation through experience']
      },
      expertise: ['Transformation', 'Seasons', 'Rebirth'],
    },
    fun: {
      spiciness: 65,
      roast: 'Spends half the year with mom, half with the husband she "chose." Complicated doesn\'t begin to cover it.',
      facts: ['Daughter of Demeter', 'Queen of underworld', 'Created the seasons']
    }
  }),

  createProfile({
    id: 'hephaestus',
    name: 'Hephaestus',
    shortName: 'Hephaestus',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Hephaestus_pushing_Dionysus_to_the_left.jpg/170px-Hephaestus_pushing_Dionysus_to_the_left.jpg',
    color: '#7A5A4A',
    era: 'God of the Forge',
    title: 'The Maker',
    tagline: 'Build, create, transform raw to refined',
    quote: '"Every flaw can become a feature with the right work."',
    category: 'Greek Pantheon',
    profile: {
      voice: {
        tone: 'Practical. Creative. Resilient.',
        patterns: ['Technical precision', 'Problem-solving', 'Craft-focused wisdom']
      },
      expertise: ['Craftsmanship', 'Fire', 'Invention'],
    },
    fun: {
      spiciness: 58,
      roast: 'The only ugly god. Thrown off Olympus by his own mom. Built all the cool stuff anyway. Respect.',
      facts: ['God of fire and forge', 'Made Achilles\' armor', 'Husband of Aphrodite']
    }
  }),
]
