// This fork's muscle maps come from the homegym weight profiles, written into each catalogue
// exercise as "muscleMap" (scripts/catalogue/build.mjs → exercise-muscle-map.json). The app has to
// use exactly those weights: the set counts per muscle, recovery and the body map all read them.
import { describe, expect, it } from 'vitest'
import MUSCLE_MAP from './exercise-muscle-map.json' with { type: 'json' }
import { EXIDX } from './exercises.js'
import { musclesOf } from './muscles.js'

const positive = w => Object.fromEntries(Object.entries(w || {}).filter(([, v]) => v > 0))

describe('catalogue muscle maps', () => {
  it('cover the shown exercises that have a profile', () => {
    expect(Object.keys(MUSCLE_MAP).length).toBeGreaterThan(1000)
  })

  it('are the weights the app credits, for every exercise that has one', () => {
    const wrong = []
    for (const [id, map] of Object.entries(MUSCLE_MAP)) {
      if (!map.muscleWeights || !EXIDX[id]) continue
      const got = musclesOf(EXIDX[id])
      const want = positive(map.muscleWeights)
      if (JSON.stringify(Object.entries(got).sort()) !== JSON.stringify(Object.entries(want).sort())) wrong.push(id)
    }
    expect(wrong).toEqual([])
  })

  it('name the weight-1 muscles as primaries and the rest as secondaries', () => {
    for (const [id, map] of Object.entries(MUSCLE_MAP)) {
      if (!map.muscleWeights) continue
      const ones = Object.keys(map.muscleWeights).filter(m => map.muscleWeights[m] >= 1).sort()
      expect([...(map.primaries || [])].sort(), id).toEqual(ones)
      for (const m of map.secondaries || []) expect(map.muscleWeights[m], id).toBeLessThan(1)
    }
  })

  it('give the bench press the triceps share set in the sheet', () => {
    expect(musclesOf(EXIDX['0025'])).toEqual({ chest: 1, triceps: 0.6, 'front-delts': 0.4, abs: 0.2 })
  })
})
