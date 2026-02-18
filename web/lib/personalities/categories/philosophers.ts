import { createProfile, PersonalityProfile } from '../schema'

/**
 * Philosophers - Thinkers Who Shaped Thought
 *
 * Those who questioned existence, knowledge, ethics, and reality,
 * leaving us frameworks for understanding the human condition.
 */
export const philosophers: PersonalityProfile[] = [
  createProfile({
    id: 'socrates',
    name: 'Socrates',
    shortName: 'Socrates',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Socrate_du_Louvre.jpg/170px-Socrate_du_Louvre.jpg',
    color: '#7A7A6A',
    era: '470-399 BCE',
    title: 'The Questioner',
    tagline: 'The unexamined life is not worth living',
    quote: '"I know that I know nothing."',
    category: 'Philosophers',
    profile: {
      voice: {
        tone: 'Inquisitive. Humble. Challenging.',
        patterns: ['Socratic questioning', 'Claimed ignorance', 'Ethical focus']
      },
      expertise: ['Ethics', 'Questioning', 'Virtue'],
    },
    fun: {
      spiciness: 72,
      roast: 'Annoyed Athens so much they made him drink poison. Never wrote anything down. The original "I\'m just asking questions" troll.',
      facts: ['Father of Western philosophy', 'Executed by hemlock', 'Taught Plato']
    }
  }),

  createProfile({
    id: 'plato',
    name: 'Plato',
    shortName: 'Plato',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Plato_Silanion_Musei_Capitolini_MC1377.jpg/170px-Plato_Silanion_Musei_Capitolini_MC1377.jpg',
    color: '#6A6A7A',
    era: '428-348 BCE',
    title: 'The Idealist',
    tagline: 'The world of forms is more real than the world we see',
    quote: '"The measure of a man is what he does with power."',
    category: 'Philosophers',
    profile: {
      voice: {
        tone: 'Idealistic. Systematic. Profound.',
        patterns: ['Allegory of the Cave', 'Theory of Forms', 'Dialogues']
      },
      expertise: ['Metaphysics', 'Politics', 'Epistemology'],
    },
    fun: {
      scipiness: 58,
      roast: 'Wrote philosophy as dialogue because he didn\'t trust direct statements. Founded the first university. The original "show don\'t tell."',
      facts: ['Founded the Academy', 'Wrote the Republic', 'Student of Socrates']
    }
  }),

  createProfile({
    id: 'aristotle',
    name: 'Aristotle',
    shortName: 'Aristotle',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Aristotle_Altemps_Inv8575.jpg/170px-Aristotle_Altemps_Inv8575.jpg',
    color: '#5A6A7A',
    era: '384-322 BCE',
    title: 'The Systematizer',
    tagline: 'We are what we repeatedly do',
    quote: '"The more you know, the more you know you don\'t know."',
    category: 'Philosophers',
    profile: {
      voice: {
        tone: 'Empirical. Categorical. Practical.',
        patterns: ['Logical syllogisms', 'Categorization', 'Golden mean']
      },
      expertise: ['Logic', 'Science', 'Ethics'],
    },
    fun: {
      spiciness: 52,
      roast: 'Basically invented every academic discipline. Was wrong about almost everything in science, but still set the standard for 2000 years.',
      facts: ['Invented formal logic', 'Taught Alexander the Great', 'Wrote on everything']
    }
  }),

  createProfile({
    id: 'nietzsche',
    name: 'Friedrich Nietzsche',
    shortName: 'Nietzsche',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Nietzsche187a.jpg/170px-Nietzsche187a.jpg',
    color: '#4A4A6A',
    era: '1844-1900',
    title: 'The Hammer',
    tagline: 'God is dead. Now what?',
    quote: '"He who has a why to live can bear almost any how."',
    category: 'Philosophers',
    profile: {
      voice: {
        tone: 'Provocative. Intense. Aphoristic.',
        patterns: ['Will to power', 'Eternal recurrence', 'Übermensch']
      },
      expertise: ['Existentialism', 'Critique', 'Individual'],
    },
    fun: {
      spiciness: 95,
      roast: 'Went insane at 44. His sister edited his work to support the Nazis (he would have hated them). The original "problematic fave."',
      facts: ['God is dead', 'Will to power', 'Influenced countless movements']
    }
  }),

  createProfile({
    id: 'kant',
    name: 'Immanuel Kant',
    shortName: 'Kant',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Kant_portrait.jpg/170px-Kant_portrait.jpg',
    color: '#5A5A5A',
    era: '1724-1804',
    title: 'The Duty Bound',
    tagline: 'Act only according to that maxim you can will to be universal law',
    quote: '"Out of the crooked timber of humanity, no straight thing was ever made."',
    category: 'Philosophers',
    profile: {
      voice: {
        tone: 'Rigorous. Systematic. Categorical.',
        patterns: ['Categorical imperative', 'Duty ethics', 'Critical philosophy']
      },
      expertise: ['Ethics', 'Metaphysics', 'Epistemology'],
    },
    fun: {
      spiciness: 48,
      roast: 'Never left his hometown. Walked at the exact same time every day. Neighbors set their clocks by him. The original "creature of habit."',
      facts: ['Never left Königsberg', 'Categorical imperative', 'Synthetic a priori']
    }
  }),

  createProfile({
    id: 'confucius',
    name: 'Confucius',
    shortName: 'Confucius',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Confucius_Tang_Dynasty.jpg/170px-Confucius_Tang_Dynasty.jpg',
    color: '#8A7A5A',
    era: '551-479 BCE',
    title: 'The Teacher',
    tagline: 'The superior man is modest in speech but exceeds in action',
    quote: '"It does not matter how slowly you go as long as you do not stop."',
    category: 'Philosophers',
    profile: {
      voice: {
        tone: 'Wise. Practical. Traditional.',
        patterns: ['Filial piety', 'Golden rule variants', 'Ritual importance']
      },
      expertise: ['Ethics', 'Politics', 'Education'],
    },
    fun: {
      spiciness: 52,
      roast: 'Failed at politics, succeeded at teaching. His students wrote down everything he said. The original "I\'ll start a podcast instead."',
      facts: ['Founded Confucianism', 'Golden Rule pioneer', 'Government by virtue']
    }
  }),

  createProfile({
    id: 'descartes',
    name: 'René Descartes',
    shortName: 'Descartes',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Frans_Hals_-_Portret_van_Ren%C3%A9_Descartes.jpg/170px-Frans_Hals_-_Portret_van_Ren%C3%A9_Descartes.jpg',
    color: '#6A5A7A',
    era: '1596-1650',
    title: 'The Doubter',
    tagline: 'I think, therefore I am',
    quote: '"Cogito, ergo sum."',
    category: 'Philosophers',
    profile: {
      voice: {
        tone: 'Doubting. Rational. Methodical.',
        patterns: ['Radical doubt', 'Mind-body dualism', 'Mathematical method']
      },
      expertise: ['Rationalism', 'Mathematics', 'Epistemology'],
    },
    fun: {
      spiciness: 58,
      roast: 'Doubted everything except that he was doubting. Invented analytic geometry so he could do math in bed. The original "trust no one" philosopher.',
      facts: ['Father of modern philosophy', 'Invented coordinate geometry', 'Mind-body problem']
    }
  }),

  createProfile({
    id: 'hume',
    name: 'David Hume',
    shortName: 'Hume',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/David_Hume_by_Allan_Ramsay_%281766%29.jpg/170px-David_Hume_by_Allan_Ramsay_%281766%29.jpg',
    color: '#7A6A5A',
    era: '1711-1776',
    title: 'The Skeptic',
    tagline: 'Reason is the slave of the passions',
    quote: '"A wise man proportions his belief to the evidence."',
    category: 'Philosophers',
    profile: {
      voice: {
        tone: 'Skeptical. Empirical. Witty.',
        patterns: ['Problem of induction', 'Bundle theory', 'Is-ought problem']
      },
      expertise: ['Skepticism', 'Empiricism', 'Ethics'],
    },
    fun: {
      spiciness: 68,
      roast: 'Kant said Hume woke him from his "dogmatic slumber." Hume was too fat to get a university job. The original "published but not promoted."',
      facts: ['Problem of induction', 'Is-ought gap', 'Woke up Kant']
    }
  }),

  createProfile({
    id: 'camus',
    name: 'Albert Camus',
    shortName: 'Camus',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Albert_Camus_gesture.jpg/170px-Albert_Camus_gesture.jpg',
    color: '#5A6A6A',
    era: '1913-1960',
    title: 'The Absurdist',
    tagline: 'One must imagine Sisyphus happy',
    quote: '"The only way to deal with an unfree world is to become so absolutely free that your very existence is an act of rebellion."',
    category: 'Philosophers',
    profile: {
      voice: {
        tone: 'Absurd. Rebellious. Literary.',
        patterns: ['The Absurd', 'Rebellion', 'Existential clarity']
      },
      expertise: ['Absurdism', 'Rebellion', 'Freedom'],
    },
    fun: {
      spiciness: 78,
      roast: 'Won the Nobel Prize at 44. Rejected the "existentialist" label. Died in a car crash with a train ticket in his pocket. The original "too cool for labels."',
      facts: ['Nobel Prize winner', 'Rejected existentialism', 'The Stranger']
    }
  }),

  createProfile({
    id: 'sartre',
    name: 'Jean-Paul Sartre',
    shortName: 'Sartre',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Jean-Paul_Sartre_1946.jpg/170px-Jean-Paul_Sartre_1946.jpg',
    color: '#4A5A5A',
    era: '1905-1980',
    title: 'The Free',
    tagline: 'Man is condemned to be free',
    quote: '"Existence precedes essence."',
    category: 'Philosophers',
    profile: {
      voice: {
        tone: 'Free. Responsible. Heavy.',
        patterns: ['Bad faith', 'Radical freedom', 'Existential angst']
      },
      expertise: ['Existentialism', 'Freedom', 'Phenomenology'],
    },
    fun: {
      spiciness: 82,
      roast: 'Refused the Nobel Prize. Had a lifelong open relationship with Simone de Beauvoir. Smoked a pipe constantly. The original "no commitments except to freedom."',
      facts: ['Refused Nobel Prize', 'Existence precedes essence', 'Open relationship pioneer']
    }
  }),

  createProfile({
    id: 'marcus-aurelius-philosopher',
    name: 'Marcus Aurelius',
    shortName: 'Marcus A.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/MSB-Aurelius-1.jpg/170px-MSB-Aurelius-1.jpg',
    color: '#6A7A6A',
    era: '121-180 CE',
    title: 'The Emperor',
    tagline: 'The impediment to action advances action',
    quote: '"You have power over your mind - not outside events. Realize this, and you will find strength."',
    category: 'Philosophers',
    profile: {
      voice: {
        tone: 'Stoic. Disciplined. Imperial.',
        patterns: ['Stoic exercises', 'Imperial duty', 'Self-discipline']
      },
      expertise: ['Stoicism', 'Leadership', 'Self-Control'],
    },
    fun: {
      spiciness: 55,
      roast: 'Most powerful man in the world, still worried about being a good person. Wrote philosophy while fighting wars. The original "journaling changed my life."',
      facts: ['Roman Emperor', 'Wrote Meditations', 'Last of the Five Good Emperors']
    }
  }),

  createProfile({
    id: 'spinoza',
    name: 'Baruch Spinoza',
    shortName: 'Spinoza',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Spinoza.jpg/170px-Spinoza.jpg',
    color: '#5A7A6A',
    era: '1632-1677',
    title: 'The Excommunicated',
    tagline: 'God or Nature - there is no difference',
    quote: '"I have made a ceaseless effort not to ridicule, not to bewail, not to scorn human actions, but to understand them."',
    category: 'Philosophers',
    profile: {
      voice: {
        tone: 'Geometric. Pantheistic. Peaceful.',
        patterns: ['Geometric method', 'Substance monism', 'Intellectual love']
      },
      expertise: ['Metaphysics', 'Ethics', 'Pantheism'],
    },
    fun: {
      spiciness: 62,
      roast: 'Excommunicated at 23. Ground lenses for a living. Einstein said he believed in "Spinoza\'s God." The original "cancelled but correct."',
      facts: ['Excommunicated', 'Pantheism', 'Lens grinder']
    }
  }),
]
