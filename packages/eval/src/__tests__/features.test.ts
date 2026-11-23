import { describe, it, expect } from 'vitest'
import { buildTextSet, setDistance } from '../features'

const SHORT_A = 'I think it is a good day. I am quite happy with the work we shipped.'
const LONG_B = 'The report was submitted; the committee reviewed it thoroughly, and after considerable deliberation the members concluded that the findings were acceptable.'

describe('buildTextSet', () => {
  it('aggregates all four feature families', () => {
    const set = buildTextSet([SHORT_A])
    expect(set.profile.functionWords['i']).toBeGreaterThan(0)
    expect(set.profile.sentence.count).toBe(2)
    expect(set.profile.mattr).toBeGreaterThan(0)
    expect(set.profile.categories.positive_emotion).toBeGreaterThan(0)
    expect(set.sentenceLengths).toEqual([7, 9])
  })
})

describe('setDistance', () => {
  it('is 0 for identical text sets', () => {
    const a = buildTextSet([SHORT_A, SHORT_A])
    const d = setDistance(a, a)
    expect(d.composite).toBeCloseTo(0, 12)
    expect(d.functionWordJS).toBeCloseTo(0, 12)
    expect(d.sentenceKS).toBeCloseTo(0, 12)
    expect(d.mattrDelta).toBeCloseTo(0, 12)
  })

  it('separates distinct styles better than split halves of one style', () => {
    const styleA = [
      'I really think we should just do it now because I am sure it works.',
      'I love the idea; I will take the lead, and I will deliver it fast.',
      'Just let me know what you think. I think it is great and very good.',
      'I am very happy we shipped it. I think my friends will love it too.',
      'I will review it now. I think the draft is good but just a bit long.',
      'We can start today. I really believe it is the best we can do now.'
    ]
    const styleB = [
      'The proposal was considered by the committee over several long meetings before any decision was made.',
      'Although the evidence suggested otherwise, the members remained unconvinced and requested additional analysis.',
      'It was eventually agreed that the report would be revised and resubmitted before the following quarter.',
      'The recommendations were implemented carefully, and the outcomes were evaluated against the stated objectives.',
      'Whether that approach remains appropriate depends on factors which have not yet been examined in sufficient detail.',
      'There is, however, considerable uncertainty about how the methodology would perform under those particular conditions.'
    ]
    const same = setDistance(buildTextSet(styleA.slice(0, 3)), buildTextSet(styleA.slice(3)))
    const cross = setDistance(buildTextSet(styleA.slice(0, 3)), buildTextSet(styleB.slice(0, 3)))
    expect(cross.composite).toBeGreaterThan(same.composite)
    expect(cross.functionWordJS).toBeGreaterThan(same.functionWordJS)
    expect(cross.sentenceMeanDelta).toBeGreaterThan(same.sentenceMeanDelta)
  })

  it('reports every component', () => {
    const d = setDistance(buildTextSet([SHORT_A]), buildTextSet([LONG_B]))
    for (const key of [
      'composite', 'functionWordJS', 'functionWordCosine', 'sentenceKS',
      'burstinessDelta', 'mattrDelta', 'categoryDelta', 'sentenceMeanDelta'
    ] as const) {
      expect(typeof d[key]).toBe('number')
    }
  })
})
