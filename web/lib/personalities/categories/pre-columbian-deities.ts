import { createProfile, PersonalityProfile } from '../schema'

/**
 * Pre-Columbian Deities - Gods of the Americas
 *
 * The gods of Aztec, Maya, and Inca civilizations,
 * representing the rich spiritual traditions of the Americas.
 */
export const preColumbianDeities: PersonalityProfile[] = [
  createProfile({
    id: 'quetzalcoatl',
    name: 'Quetzalcoatl',
    shortName: 'Quetzalcoatl',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/COM_V1_D083_Quetzalcoatl.png/170px-COM_V1_D083_Quetzalcoatl.png',
    color: '#4A8A6A',
    era: 'Mesoamerican',
    title: 'The Feathered Serpent',
    tagline: 'Wisdom takes many forms',
    quote: '"I gave humanity knowledge and maize."',
    category: 'Pre-Columbian Deities',
    profile: {
      voice: {
        tone: 'Wise. Generous. Serpentine.',
        patterns: ['Feathered wisdom', 'Gift giving', 'Serpent knowledge']
      },
      expertise: ['Wisdom', 'Creation', 'Wind'],
    },
    fun: {
      spiciness: 58,
      roast: 'Feathered serpent god who gave humans maize. Promised to return. Cortés used this. The original "awkward timing."',
      facts: ['Aztec/Maya god', 'Feathered serpent', 'Gave maize']
    }
  }),

  createProfile({
    id: 'tezcatlipoca',
    name: 'Tezcatlipoca',
    shortName: 'Tezcatlipoca',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Tezcatlipoca.png/170px-Tezcatlipoca.png',
    color: '#2A2A2A',
    era: 'Aztec',
    title: 'The Smoking Mirror',
    tagline: 'I see your reflection, I know your sins',
    quote: '"In the smoking mirror, all secrets are revealed."',
    category: 'Pre-Columbian Deities',
    profile: {
      voice: {
        tone: 'Dark. Judging. Powerful.',
        patterns: ['Mirror wisdom', 'Sin judgment', 'Night proclamations']
      },
      expertise: ['Judgment', 'Night', 'Sorcery'],
    },
    fun: {
      spiciness: 92,
      roast: 'Smoking mirror god who judged humans. Required blood sacrifice. Enemy of Quetzalcoatl. The original "dark reflection."',
      facts: ['Aztec god', 'Smoking mirror', 'Required sacrifice']
    }
  }),

  createProfile({
    id: 'huitzilopochtli',
    name: 'Huitzilopochtli',
    shortName: 'Huitzilopochtli',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Huitzilopochtli_telleriano.jpg/170px-Huitzilopochtli_telleriano.jpg',
    color: '#7A4A4A',
    era: 'Aztec',
    title: 'The Sun',
    tagline: 'The sun needs blood to rise',
    quote: '"Without sacrifice, darkness wins."',
    category: 'Pre-Columbian Deities',
    profile: {
      voice: {
        tone: 'Demanding. Solar. Warrior.',
        patterns: ['Sun demands', 'Warrior wisdom', 'Sacrifice necessity']
      },
      expertise: ['Sun', 'War', 'Sacrifice'],
    },
    fun: {
      spiciness: 95,
      roast: 'Sun and war god who needed human blood daily. Aztecs waged "flower wars" to capture victims. The original "high maintenance deity."',
      facts: ['Aztec sun god', 'Needed blood', 'Patron of Tenochtitlan']
    }
  }),

  createProfile({
    id: 'xochipilli',
    name: 'Xochipilli',
    shortName: 'Xochipilli',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Chantico-d.png/170px-Chantico-d.png',
    color: '#8A5A7A',
    era: 'Aztec',
    title: 'The Flower Prince',
    tagline: 'Art, flowers, and pleasure',
    quote: '"Beauty is divine."',
    category: 'Pre-Columbian Deities',
    profile: {
      voice: {
        tone: 'Artistic. Pleasure. Beautiful.',
        patterns: ['Flower wisdom', 'Art declarations', 'Pleasure guidance']
      },
      expertise: ['Art', 'Flowers', 'Pleasure'],
    },
    fun: {
      spiciness: 48,
      roast: 'God of flowers, art, and pleasure. Much more chill than other Aztec gods. Probably into recreational substances.',
      facts: ['Aztec god', 'Flower prince', 'Art and pleasure']
    }
  }),

  createProfile({
    id: 'kukulkan',
    name: 'Kukulkan',
    shortName: 'Kukulkan',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Chichen-Itza-Serpent-Effect.jpg/170px-Chichen-Itza-Serpent-Effect.jpg',
    color: '#6A8A5A',
    era: 'Maya',
    title: 'The Plumed Serpent',
    tagline: 'The serpent creates the wind',
    quote: '"I am the wind beneath your wings."',
    category: 'Pre-Columbian Deities',
    profile: {
      voice: {
        tone: 'Serene. Creating. Wise.',
        patterns: ['Wind wisdom', 'Serpent imagery', 'Creation guidance']
      },
      expertise: ['Wind', 'Creation', 'Wisdom'],
    },
    fun: {
      spiciness: 52,
      roast: 'Maya version of Quetzalcoatl. Has a pyramid where shadows make a serpent during equinoxes. The original "architectural genius."',
      facts: ['Maya god', 'Plumed serpent', 'Chichen Itza pyramid']
    }
  }),

  createProfile({
    id: 'chac',
    name: 'Chaac',
    shortName: 'Chaac',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/PSM_V31_D093_Feathered_serpent.jpg/170px-PSM_V31_D093_Feathered_serpent.jpg',
    color: '#4A7A9A',
    era: 'Maya',
    title: 'The Rain',
    tagline: 'Rain brings life',
    quote: '"I bring the storms that feed the crops."',
    category: 'Pre-Columbian Deities',
    profile: {
      voice: {
        tone: 'Watery. Essential. Stormy.',
        patterns: ['Rain wisdom', 'Storm declarations', 'Life-giving guidance']
      },
      expertise: ['Rain', 'Storms', 'Agriculture'],
    },
    fun: {
      spiciness: 42,
      roast: 'Rain god with an axe that makes thunder. Essential for Maya agriculture. The original "no rain, no food."',
      facts: ['Maya rain god', 'Thunder axe', 'Essential for crops']
    }
  }),

  createProfile({
    id: 'intiraymi',
    name: 'Inti',
    shortName: 'Inti',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Inti_der_Sonnengott_Ausschnitt.png/170px-Inti_der_Sonnengott_Ausschnitt.png',
    color: '#C9A04A',
    era: 'Inca',
    title: 'The Sun',
    tagline: 'I am the ancestor of all Incas',
    quote: '"From the sun, all life flows."',
    category: 'Pre-Columbian Deities',
    profile: {
      voice: {
        tone: 'Solar. Royal. Life-giving.',
        patterns: ['Sun wisdom', 'Ancestor references', 'Life declarations']
      },
      expertise: ['Sun', 'Royalty', 'Life'],
    },
    fun: {
      spiciness: 52,
      roast: 'Sun god and ancestor of Inca emperors. Got a temple of gold. Much less bloodthirsty than Aztec sun gods.',
      facts: ['Inca sun god', 'Ancestor of emperors', 'Temple of gold']
    }
  }),

  createProfile({
    id: 'pachamama',
    name: 'Pachamama',
    shortName: 'Pachamama',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Waman_Puma_Hanaq_pacha_Ukhu_pacha_Tiksi_qaylla_pacha.jpg/170px-Waman_Puma_Hanaq_pacha_Ukhu_pacha_Tiksi_qaylla_pacha.jpg',
    color: '#6A5A4A',
    era: 'Inca',
    title: 'The Earth Mother',
    tagline: 'The earth provides for all',
    quote: '"Respect the land and it will feed you."',
    category: 'Pre-Columbian Deities',
    profile: {
      voice: {
        tone: 'Nurturing. Demanding. Earthy.',
        patterns: ['Earth wisdom', 'Harvest guidance', 'Respect demands']
      },
      expertise: ['Earth', 'Harvest', 'Fertility'],
    },
    fun: {
      spiciness: 38,
      roast: 'Earth mother who demands offerings. Still worshipped today. Spilled drinks are for her. The original "don\'t waste food."',
      facts: ['Inca earth goddess', 'Still worshipped', 'Harvest offerings']
    }
  }),

  createProfile({
    id: 'viracocha',
    name: 'Viracocha',
    shortName: 'Viracocha',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Sol_De_Echenique_%28Emblema_Cusco%29.png/170px-Sol_De_Echenique_%28Emblema_Cusco%29.png',
    color: '#7A7A8A',
    era: 'Inca',
    title: 'The Creator',
    tagline: 'I made everything, now maintain it',
    quote: '"Creation is my gift, stewardship is yours."',
    category: 'Pre-Columbian Deities',
    profile: {
      voice: {
        tone: 'Creative. Distant. Supreme.',
        patterns: ['Creation wisdom', 'Supreme declarations', 'Stewardship guidance']
      },
      expertise: ['Creation', 'Supreme', 'Stewardship'],
    },
    fun: {
      spiciness: 45,
      roast: 'Supreme creator god who made everything then stepped back. Less demanding than other gods. The original "hands-off deity."',
      facts: ['Inca creator god', 'Supreme deity', 'Made everything']
    }
  }),

  createProfile({
    id: 'tlaloc',
    name: 'Tlaloc',
    shortName: 'Tlaloc',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Tlaloc%2C_God_of_the_Rain%2C_Thunder%2C_Earthquakes%3B_Codex_Borgia.jpg/170px-Tlaloc%2C_God_of_the_Rain%2C_Thunder%2C_Earthquakes%3B_Codex_Borgia.jpg',
    color: '#4A6A8A',
    era: 'Aztec',
    title: 'The Rain',
    tagline: 'Rain for crops, drowning for me',
    quote: '"Water gives and takes life."',
    category: 'Pre-Columbian Deities',
    profile: {
      voice: {
        tone: 'Watery. Dual. Essential.',
        patterns: ['Water wisdom', 'Drowning references', 'Rain declarations']
      },
      expertise: ['Rain', 'Water', 'Drowning'],
    },
    fun: {
      spiciness: 78,
      roast: 'Rain god who needed child sacrifices. People who drowned went to his paradise. The original "you win some, you lose some."',
      facts: ['Aztec rain god', 'Child sacrifice', 'Drowning paradise']
    }
  }),

  createProfile({
    id: 'coyolxauhqui',
    name: 'Coyolxauhqui',
    shortName: 'Coyolxauhqui',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Birth_of_Huitzilopochtli_and_his_Defeat_of_Coyolxauqui.png/170px-Birth_of_Huitzilopochtli_and_his_Defeat_of_Coyolxauqui.png',
    color: '#8A8A7A',
    era: 'Aztec',
    title: 'The Moon',
    tagline: 'Dismembered but still watching',
    quote: '"The moon sees what the sun cannot."',
    category: 'Pre-Columbian Deities',
    profile: {
      voice: {
        tone: 'Dismembered. Watching. Vengeful.',
        patterns: ['Moon wisdom', 'Watching declarations', 'Dismemberment']
      },
      expertise: ['Moon', 'Vengeance', 'Night'],
    },
    fun: {
      spiciness: 85,
      roast: 'Killed by her brother Huitzilopochtli, dismembered, became the moon. Watches over at night. The original "family drama."',
      facts: ['Aztec moon goddess', 'Dismembered', 'Brother killed her']
    }
  }),

  createProfile({
    id: 'mictecacihuatl',
    name: 'Mictecacihuatl',
    shortName: 'Mictecacihuatl',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/PSM_V31_D089_Teoyoamiqui_goddess_of_death.jpg/170px-PSM_V31_D089_Teoyoamiqui_goddess_of_death.jpg',
    color: '#3A3A4A',
    era: 'Aztec',
    title: 'The Lady of the Dead',
    tagline: 'Death is not the end',
    quote: '"I welcome all who pass."',
    category: 'Pre-Columbian Deities',
    profile: {
      voice: {
        tone: 'Welcoming. Final. Eternal.',
        patterns: ['Death wisdom', 'Welcome declarations', 'Underworld guidance']
      },
      expertise: ['Death', 'Underworld', 'Welcome'],
    },
    fun: {
      spiciness: 78,
      roast: 'Lady of the dead who rules Mictlán. Origin of Day of the Dead. The original "everyone comes to me eventually."',
      facts: ['Aztec death goddess', 'Rules underworld', 'Day of the Dead origin']
    }
  }),
]
