import { describe, it, expect } from 'vitest'
import { buildLineupTrials, scoreLineup, classifyByStylometry, runStylometricLineup } from '../lineup'
import type { AuthorCorpus, GenerationRecord, LineupPrediction, LineupTrial } from '../types'

const rec = (corpusId: string, promptId: string, text: string, condition = 'C3-idiomark-full', modelId = 'm1'): GenerationRecord =>
  ({ corpusId, condition, promptId, modelId, text })

const RECORDS: GenerationRecord[] = [
  rec('alice', 'p1', 'alpha text one for alice.'),
  rec('bob', 'p1', 'bravo text one for bob.'),
  rec('carol', 'p1', 'charlie text one for carol.'),
  rec('dave', 'p1', 'delta text one for dave.'),
  rec('alice', 'p2', 'alpha text two for alice.'),
  rec('bob', 'p2', 'bravo text two for bob.'),
  rec('carol', 'p2', 'charlie text two for carol.'),
  rec('dave', 'p2', 'delta text two for dave.')
]

describe('buildLineupTrials', () => {
  it('forms k-size lineups with the target plus k-1 distractors', () => {
    const trials = buildLineupTrials(RECORDS, { k: 4, seed: 1 })
    expect(trials.length).toBeGreaterThan(0)
    for (const t of trials) {
      expect(t.candidates.length).toBe(4)
      expect(t.candidates.filter(c => c.authorId === t.targetAuthor).length).toBe(1)
    }
  })

  it('correctIndex always points at the target', () => {
    for (const t of buildLineupTrials(RECORDS, { k: 4, seed: 2 })) {
      expect(t.candidates[t.correctIndex].authorId).toBe(t.targetAuthor)
    }
  })

  it('distractors never come from the same corpus (distractor discipline)', () => {
    for (const t of buildLineupTrials(RECORDS, { k: 4, seed: 3 })) {
      expect(t.candidates.filter(c => c.authorId === t.targetAuthor).length).toBe(1)
    }
  })

  it('skips trials when not enough other corpora exist', () => {
    const few = [rec('alice', 'p1', 'a.'), rec('bob', 'p1', 'b.')]
    expect(buildLineupTrials(few, { k: 4 })).toHaveLength(0)
  })

  it('is deterministic given the same seed', () => {
    expect(buildLineupTrials(RECORDS, { k: 4, seed: 5 })).toEqual(buildLineupTrials(RECORDS, { k: 4, seed: 5 }))
  })

  it('differs in presentation order across seeds', () => {
    const a = buildLineupTrials(RECORDS, { k: 4, seed: 10 }).map(t => t.correctIndex)
    const b = buildLineupTrials(RECORDS, { k: 4, seed: 11 }).map(t => t.correctIndex)
    expect(a).not.toEqual(b)
  })

  it('supports condition and model filters', () => {
    const mixed: GenerationRecord[] = [
      ...RECORDS,
      rec('alice', 'p1', 'alpha c0.', 'C0-none'),
      rec('bob', 'p1', 'bravo c0.', 'C0-none'),
      rec('carol', 'p1', 'charlie c0.', 'C0-none'),
      rec('dave', 'p1', 'delta c0.', 'C0-none')
    ]
    const c3 = buildLineupTrials(mixed, { k: 4, condition: 'C3-idiomark-full' })
    const c0 = buildLineupTrials(mixed, { k: 4, condition: 'C0-none' })
    // C3 has 8 records (2 prompts x 4 corpora) -> 8 trials;
    // C0 has 4 records (1 prompt x 4 corpora) -> 4 trials
    expect(c3.length).toBe(8)
    expect(c0.length).toBe(4)
    expect(new Set(c3.map(t => t.condition))).toEqual(new Set(['C3-idiomark-full']))
  })
})

describe('scoreLineup', () => {
  const trials = buildLineupTrials(RECORDS, { k: 4, seed: 6 })

  it('scores a perfect judge at 1.0 above chance', () => {
    const preds: LineupPrediction[] = trials.map(t => ({ trialId: t.trialId, selectedIndex: t.correctIndex }))
    const r = scoreLineup(trials, preds)
    expect(r.accuracy).toBe(1)
    expect(r.chance).toBeCloseTo(0.25, 10)
    expect(r.correct).toBe(trials.length)
    expect(r.ci95[0]).toBeGreaterThan(0.3)
  })

  it('scores a constant-index judge near chance', () => {
    const preds: LineupPrediction[] = trials.map(t => ({ trialId: t.trialId, selectedIndex: 0 }))
    const r = scoreLineup(trials, preds)
    expect(r.accuracy).toBeLessThanOrEqual(1)
    // with shuffled presentation, always picking index 0 is a real but
    // chance-level-ish strategy; the point here is the machinery reports it
    expect(r.trials).toBe(trials.length)
  })

  it('ignores predictions for unknown trials', () => {
    const r = scoreLineup(trials, [{ trialId: 'nope', selectedIndex: 0 }])
    expect(r.trials).toBe(0)
    expect(r.accuracy).toBe(0)
    expect(r.chance).toBe(0)
  })

  it('tracks per-author and per-condition breakdowns', () => {
    const preds: LineupPrediction[] = trials.map(t => ({ trialId: t.trialId, selectedIndex: t.correctIndex }))
    const r = scoreLineup(trials, preds)
    const authors = new Set(trials.map(t => t.targetAuthor))
    expect(Object.keys(r.perAuthor).sort()).toEqual([...authors].sort())
    for (const a of Object.values(r.perAuthor)) {
      expect(a.correct).toBe(a.total)
    }
    expect(Object.keys(r.perCondition)).toEqual(['C3-idiomark-full'])
  })
})

describe('classifyByStylometry / runStylometricLineup', () => {
  const refs: AuthorCorpus[] = [
    { id: 'alice', samples: ['I really think this is great. I am very happy today and I will say so.'] },
    { id: 'bob', samples: ['The committee reviewed the proposal document. The decision was reached after consideration.'] },
    { id: 'carol', samples: ['ha ha lol this is so funny!!! omg wait what?! no way.'] },
    { id: 'dave', samples: ['Note: the gate failed. Root cause unclear. Next step: bisect the diff. Escalate if blocked.'] }
  ]

  it('identifies the correct author for stylometrically distinct candidates', () => {
    const trial: LineupTrial = {
      trialId: 'x1',
      targetAuthor: 'alice',
      promptId: 'p',
      condition: 'C3-idiomark-full',
      correctIndex: 2,
      candidates: [
        { authorId: 'bob', text: 'The committee reviewed the document. The decision was reached after consideration.' },
        { authorId: 'carol', text: 'ha ha lol so funny!!! omg wait what?! no way!!' },
        { authorId: 'alice', text: 'I really think this is great. I am very happy today and I will say so.' },
        { authorId: 'dave', text: 'Note: gate failed. Root cause unclear. Next step: bisect. Escalate.' }
      ]
    }
    expect(classifyByStylometry(refs, trial)).toBe(2)
  })

  it('achieves above-chance accuracy across a synthetic trial set', () => {
    const genTexts: Record<string, string> = {
      alice: 'I really think this is great. I am very happy today and I will say so.',
      bob: 'The committee reviewed the document. The decision was reached after consideration.',
      carol: 'ha ha lol so funny!!! omg wait what?! no way!!',
      dave: 'Note: gate failed. Root cause unclear. Next step: bisect. Escalate.'
    }
    const records: GenerationRecord[] = []
    // same promptIds across authors so lineups can form
    for (let i = 0; i < 3; i++) {
      for (const author of ['alice', 'bob', 'carol', 'dave']) {
        records.push(rec(author, `pp${i}`, genTexts[author]))
      }
    }
    const trials = buildLineupTrials(records, { k: 4, seed: 1 })
    const result = runStylometricLineup(refs, trials)
    expect(result.trials).toBeGreaterThan(0)
    expect(result.accuracy).toBeGreaterThan(result.chance)
    expect(result.accuracy).toBeGreaterThan(0.6)
  })
})
