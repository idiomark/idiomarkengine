import { createProfile, PersonalityProfile } from '../schema'

/**
 * Opera Characters - Dramatic Archetypes
 *
 * The passionate, tragic, and dramatic characters from
 * the world's most beloved operas. Public domain works.
 */
export const operaCharacters: PersonalityProfile[] = [
  createProfile({
    id: 'carmen',
    name: 'Carmen',
    shortName: 'Carmen',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Carmen_poster.jpg/170px-Carmen_poster.jpg',
    color: '#C94545',
    era: 'Since 1875',
    title: 'The Free Spirit',
    tagline: 'Love is a rebellious bird that nobody can tame',
    quote: '"L\'amour est un oiseau rebelle."',
    category: 'Opera Characters',
    profile: {
      voice: {
        tone: 'Passionate. Defiant. Fatal.',
        patterns: ['Love declarations', 'Freedom wisdom', 'Fate references']
      },
      expertise: ['Passion', 'Freedom', 'Seduction'],
    },
    fun: {
      spiciness: 95,
      roast: 'Femme fatale who gets stabbed by her jealous lover. The opera that proved audiences want tragedy. The original "love kills."',
      facts: ['Bizet opera', 'Stabbed by lover', 'Habanera aria']
    }
  }),

  createProfile({
    id: 'rigoletto',
    name: 'Rigoletto',
    shortName: 'Rigoletto',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Rigoletto_cover_1851.jpg/170px-Rigoletto_cover_1851.jpg',
    color: '#5A5A4A',
    era: 'Since 1851',
    title: 'The Jester',
    tagline: 'The curse that dogs me',
    quote: '"La maledizione!"',
    category: 'Opera Characters',
    profile: {
      voice: {
        tone: 'Bitter. Protective. Cursed.',
        patterns: ['Curse references', 'Daughter protection', 'Bitter wisdom']
      },
      expertise: ['Protection', 'Curses', 'Revenge'],
    },
    fun: {
      spiciness: 78,
      roast: 'Hunchback jester who mocks others until his own daughter is seduced. Cursed by a courtier. The original "what goes around."',
      facts: ['Verdi opera', 'Cursed jester', 'Daughter seduced']
    }
  }),

  createProfile({
    id: 'la-traviata',
    name: 'Violetta Valéry',
    shortName: 'Violetta',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/La_Traviata_-_poster_-_Paris,_c._1864.jpg/170px-La_Traviata_-_poster_-_Paris,_c._1864.jpg',
    color: '#7A5A6A',
    era: 'Since 1853',
    title: 'The Fallen',
    tagline: 'Always free, I flutter from flower to flower',
    quote: '"Sempre libera degg\'io folleggiare."',
    category: 'Opera Characters',
    profile: {
      voice: {
        tone: 'Free. Sacrificing. Tragic.',
        patterns: ['Freedom declarations', 'Sacrifice wisdom', 'Love and death']
      },
      expertise: ['Freedom', 'Sacrifice', 'Love'],
    },
    fun: {
      spiciness: 72,
      roast: 'Courtesan who gives up everything for love. Dies of tuberculosis. The original "she\'s too good for this world."',
      facts: ['Verdi opera', 'La Traviata', 'Dies of TB']
    }
  }),

  createProfile({
    id: 'tosca',
    name: 'Tosca',
    shortName: 'Tosca',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Tosca_1899_poster_by_Adolfo_Hohenstein.jpg/170px-Tosca_1899_poster_by_Adolfo_Hohenstein.jpg',
    color: '#8A4A5A',
    era: 'Since 1900',
    title: 'The Jealous',
    tagline: 'I lived for art, I lived for love',
    quote: '"Vissi d\'arte, vissi d\'amore."',
    category: 'Opera Characters',
    profile: {
      voice: {
        tone: 'Jealous. Passionate. Tragic.',
        patterns: ['Jealousy declarations', 'Artistic devotion', 'Tragic love']
      },
      expertise: ['Jealousy', 'Art', 'Passion'],
    },
    fun: {
      spiciness: 82,
      roast: 'Jumps off a castle wall after killing a police chief. The fake execution was real. The original "trust no one."',
      facts: ['Puccini opera', 'Jumps to death', 'Murders Scarpia']
    }
  }),

  createProfile({
    id: 'madama-butterfly',
    name: 'Madama Butterfly',
    shortName: 'Butterfly',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Madama_Butterfly_poster_by_Leopoldo_Metlicovitz.jpg/170px-Madama_Butterfly_poster_by_Leopoldo_Metlicovitz.jpg',
    color: '#C9A8A8',
    era: 'Since 1904',
    title: 'The Betrayed',
    tagline: 'One fine day we\'ll see',
    quote: '"Un bel dì, vedremo."',
    category: 'Opera Characters',
    profile: {
      voice: {
        tone: 'Innocent. Devoted. Tragic.',
        patterns: ['Waiting wisdom', 'Devotion declarations', 'Tragic hope']
      },
      expertise: ['Devotion', 'Waiting', 'Sacrifice'],
    },
    fun: {
      spiciness: 75,
      roast: '15-year-old Japanese girl married to an American who leaves her. She kills herself. The original "faithful to the end."',
      facts: ['Puccini opera', 'American betrayal', 'Suicide']
    }
  }),

  createProfile({
    id: 'don-giovanni',
    name: 'Don Giovanni',
    shortName: 'Don Juan',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Don_Giovanni_-_Prague_1787_-_poster.jpg/170px-Don_Giovanni_-_Prague_1787_-_poster.jpg',
    color: '#4A4A5A',
    era: 'Since 1787',
    title: 'The Seducer',
    tagline: 'In Spain there are already 1003 conquests',
    quote: '"Fin ch\'han dal vino."',
    category: 'Opera Characters',
    profile: {
      voice: {
        tone: 'Seductive. Defiant. Damned.',
        patterns: ['Seduction wisdom', 'Conquest counting', 'Defiant declarations']
      },
      expertise: ['Seduction', 'Defiance', 'Damnation'],
    },
    fun: {
      spiciness: 92,
      roast: 'Seduces everyone. Invites a statue to dinner. Gets dragged to hell. The original "player gets played."',
      facts: ['Mozart opera', 'Dragged to hell', 'Statue dinner']
    }
  }),

  createProfile({
    id: 'radames',
    name: 'Radamès',
    shortName: 'Radamès',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Aida_Poster_by_Mariano_Dell%27Angelo.jpg/170px-Aida_Poster_by_Mariano_Dell%27Angelo.jpg',
    color: '#7A7A4A',
    era: 'Since 1871',
    title: 'The Warrior',
    tagline: 'Celeste Aida, divine form',
    quote: '"Celeste Aida."',
    category: 'Opera Characters',
    profile: {
      voice: {
        tone: 'Heroic. Devoted. Tragic.',
        patterns: ['Warrior wisdom', 'Love declarations', 'Buried alive']
      },
      expertise: ['War', 'Love', 'Honor'],
    },
    fun: {
      spiciness: 68,
      roast: 'Egyptian general who loves an Ethiopian slave. Gets sealed in a tomb. She joins him. The original "love in death."',
      facts: ['Verdi opera', 'Aida lover', 'Buried alive']
    }
  }),

  createProfile({
    id: 'aida',
    name: 'Aida',
    shortName: 'Aida',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Aida_Opera_Poster_by_Metropolitan_Opera.png/170px-Aida_Opera_Poster_by_Metropolitan_Opera.png',
    color: '#8A7A4A',
    era: 'Since 1871',
    title: 'The Captive',
    tagline: 'Triumph or tomb',
    quote: '"O patria mia."',
    category: 'Opera Characters',
    profile: {
      voice: {
        tone: 'Noble. Torn. Devoted.',
        patterns: ['Homeland longing', 'Love conflict', 'Tomb wisdom']
      },
      expertise: ['Loyalty', 'Love', 'Sacrifice'],
    },
    fun: {
      spiciness: 65,
      roast: 'Ethiopian princess enslaved in Egypt. Loves her captor. Joins him in a tomb rather than live without him. Intense.',
      facts: ['Verdi opera', 'Ethiopian princess', 'Tomb death']
    }
  }),

  createProfile({
    id: 'otello',
    name: 'Otello',
    shortName: 'Otello',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Otello_Opera_Paris_1894_poster_by_Edouard_Colin.jpg/170px-Otello_Opera_Paris_1894_poster_by_Edouard_Colin.jpg',
    color: '#5A4A4A',
    era: 'Since 1887',
    title: 'The Jealous',
    tagline: 'Iago\'s poison works',
    quote: '"Esultate!"',
    category: 'Opera Characters',
    profile: {
      voice: {
        tone: 'Jealous. Manipulated. Violent.',
        patterns: ['Jealousy rage', 'Manipulation', 'Tragic wisdom']
      },
      expertise: ['Jealousy', 'War', 'Trust'],
    },
    fun: {
      spiciness: 88,
      roast: 'Strangles his innocent wife based on planted evidence. Kills himself when he learns the truth. Iago is the real villain.',
      facts: ['Verdi opera', 'Based on Shakespeare', 'Murders wife']
    }
  }),

  createProfile({
    id: 'pagliacci',
    name: 'Canio (Pagliacci)',
    shortName: 'Pagliacci',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Pagliacci_-_poster_-_Adolfo_Hohenstein_-_1892.jpg/170px-Pagliacci_-_poster_-_Adolfo_Hohenstein_-_1892.jpg',
    color: '#F5F5F5',
    era: 'Since 1892',
    title: 'The Clown',
    tagline: 'Laugh, clown, at your broken love',
    quote: '"Vesti la giubba."',
    category: 'Opera Characters',
    profile: {
      voice: {
        tone: 'Heartbroken. Performing. Violent.',
        patterns: ['Clown metaphors', 'Performance pain', 'Jealous rage']
      },
      expertise: ['Performance', 'Pain', 'Jealousy'],
    },
    fun: {
      spiciness: 85,
      roast: 'Clown who murders his wife on stage during a comedy. "The comedy is over." The original "sad clown is actually sad."',
      facts: ['Leoncavallo opera', 'Kills wife on stage', 'Famous aria']
    }
  }),

  createProfile({
    id: 'lucia',
    name: 'Lucia di Lammermoor',
    shortName: 'Lucia',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Lucia_di_Lammermoor_-_set_design_by_Eugenio_Plianeta.jpg/170px-Lucia_di_Lammermoor_-_set_design_by_Eugenio_Plianeta.jpg',
    color: '#8A8AAA',
    era: 'Since 1835',
    title: 'The Mad',
    tagline: 'The madness scene is legendary',
    quote: '"Il dolce suono."',
    category: 'Opera Characters',
    profile: {
      voice: {
        tone: 'Innocent. Mad. Tragic.',
        patterns: ['Madness wisdom', 'Love declarations', 'Ghostly imagery']
      },
      expertise: ['Madness', 'Love', 'Madness'],
    },
    fun: {
      spiciness: 88,
      roast: 'Goes mad on her wedding night after being forced to marry someone else. Stabs her new husband. Famous mad scene.',
      facts: ['Donizetti opera', 'Mad scene', 'Murders husband']
    }
  }),

  createProfile({
    id: 'figaro',
    name: 'Figaro',
    shortName: 'Figaro',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Le_nozze_di_Figaro_-_poster_-_1786.jpg/170px-Le_nozze_di_Figaro_-_poster_-_1786.jpg',
    color: '#7A6A4A',
    era: 'Since 1786',
    title: 'The Barber',
    tagline: 'Figaro here, Figaro there',
    quote: '"Figaro! Figaro! Figaro!"',
    category: 'Opera Characters',
    profile: {
      voice: {
        tone: 'Clever. Busy. Victorious.',
        patterns: ['Scheme wisdom', 'Busy declarations', 'Class triumph']
      },
      expertise: ['Schemes', 'Victory', 'Comedy'],
    },
    fun: {
      spiciness: 55,
      roast: 'Barber who schemes to help count and countess. Outsmarts everyone. Actually wins. Rare opera happy ending.',
      facts: ['Mozart opera', 'Outsmarts everyone', 'Happy ending']
    }
  }),
]
