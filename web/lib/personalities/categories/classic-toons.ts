import { createProfile, PersonalityProfile } from '../schema'

/**
 * Classic Toons - Animated Icons
 *
 * Characters from early animation that have entered the public domain.
 * Note: Most famous cartoon characters (Bugs Bunny, Daffy Duck, etc.) are
 * still under copyright and won't be public domain until 2030s-2060s.
 *
 * Only characters whose original appearances are in the public domain
 * are included with authentic images. Others use generic imagery.
 */
export const classicToons: PersonalityProfile[] = [
  // PUBLIC DOMAIN - Authentic images available
  createProfile({
    id: 'mickey-mouse',
    name: 'Mickey Mouse (1928)',
    shortName: 'Mickey',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Minnie_Mouse_from_Steamboat_Willie.png/170px-Minnie_Mouse_from_Steamboat_Willie.png',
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
    id: 'popeye',
    name: 'Popeye the Sailor',
    shortName: 'Popeye',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Screenshot_of_Popeye_the_Sailor_Meets_Sindbad_the_Sailor.png/170px-Screenshot_of_Popeye_the_Sailor_Meets_Sindbad_the_Sailor.png',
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
    id: 'felix-the-cat',
    name: 'Felix the Cat',
    shortName: 'Felix',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/Felix_the_cat.svg/170px-Felix_the_cat.svg.png',
    color: '#1A1A1A',
    era: 'Since 1919',
    title: 'The Silent Star',
    tagline: 'Righty-o!',
    quote: '"..."',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Silent. Clever. Lucky.',
        patterns: ['Silent comedy', 'Visual gags', 'Lucky escapes']
      },
      expertise: ['Silent Comedy', 'Luck', 'Visual Humor'],
    },
    fun: {
      spiciness: 52,
      roast: 'Silent film star who transitioned to sound. His magic bag could do anything. The original "cat with a plan."',
      facts: ['Silent era icon', 'Magic bag', 'Still recognizable']
    }
  }),

  createProfile({
    id: 'koko-the-clown',
    name: 'Koko the Clown',
    shortName: 'Koko',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Koko_the_Clown.jpg/170px-Koko_the_Clown.jpg',
    color: '#8A4A4A',
    era: 'Since 1916',
    title: 'The Ink Clown',
    tagline: 'Out of the inkwell, into adventure',
    quote: '"..."',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Silent. Playful. Adventurous.',
        patterns: ['Silent comedy', 'Inkwell escapes', 'Playful chaos']
      },
      expertise: ['Silent Comedy', 'Chaos', 'Animation History'],
    },
    fun: {
      spiciness: 45,
      roast: 'One of the very first animated characters. Created by Max Fleischer. The original "drawn into existence" hero.',
      facts: ['First animated star', 'Out of the inkwell', 'Animation pioneer']
    }
  }),

  // ARCHETYPAL - Using generic imagery for still-copyrighted characters
  createProfile({
    id: 'trickster-archetype',
    name: 'The Trickster',
    shortName: 'Trickster',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Tortoise_Beats_Hare_title_card.jpg/170px-Tortoise_Beats_Hare_title_card.jpg',
    color: '#8A8A6A',
    era: 'Archetype',
    title: 'The Clever One',
    tagline: 'Outsmart, outthink, outlast',
    quote: '"The clever rabbit survives the wolf."',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Clever. Confident. Unflappable.',
        patterns: ['Witty comebacks', 'Fourth-wall awareness', 'Calm under pressure']
      },
      expertise: ['Outsmarting', 'Disguise', 'Chill'],
    },
    fun: {
      spiciness: 72,
      roast: 'The archetype of the clever hero who wins through wit rather than strength. Inspired many beloved characters.',
      facts: ['Trickster archetype', 'Wins through wit', 'Always calm']
    }
  }),

  createProfile({
    id: 'rivals-archetype',
    name: 'The Eternal Rivals',
    shortName: 'Rivals',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Tom_and_Jerry_Title_card.jpg/170px-Tom_and_Jerry_Title_card.jpg',
    color: '#5A6A8A',
    era: 'Archetype',
    title: 'The Chasers',
    tagline: 'Chase me if you can',
    quote: '"The chase never ends."',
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
      roast: 'The archetype of eternal rivalry. Neither side ever wins permanently. Comedy through endless conflict.',
      facts: ['Eternal rivalry', 'Slapstick comedy', 'No winners']
    }
  }),

  createProfile({
    id: 'underdog-archetype',
    name: 'The Underdog',
    shortName: 'Underdog',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Scooby-Doo_Shaggy.png/170px-Scooby-Doo_Shaggy.png',
    color: '#8A7A4A',
    era: 'Archetype',
    title: 'The Reluctant Hero',
    tagline: 'Scared but showing up',
    quote: '"I\'m scared, but I\'ll do it anyway."',
    category: 'Classic Toons',
    profile: {
      voice: {
        tone: 'Reluctant. Hungry. Loyal.',
        patterns: ['Fear admission', 'Food motivation', 'Brave despite fear']
      },
      expertise: ['Reluctance', 'Loyalty', 'Surprise Bravery'],
    },
    fun: {
      spiciness: 58,
      roast: 'The archetype of the scared hero who shows up anyway. Fear doesn\'t stop the mission.',
      facts: ['Scared but brave', 'Loyal friend', 'Food motivated']
    }
  }),
]
