// Exercises the catalogue no longer offers ("hidden", or "mergedInto" another): kept for the
// workouts that name them, left out of every list, and an id on its way in lands on the keeper.
import { describe, it, expect } from 'vitest'
import { EXIDX, CATALOGUE, SHOWN_CATALOGUE, allExercises, canonicalExId, isRetiredEx, searchExercises } from './exercises.js'
import { exerciseIdsFor } from './structuralBalance.js'

const merged = CATALOGUE.find(e => e.mi)
const hidden = CATALOGUE.find(e => e.hx)

describe('retired catalogue exercises', () => {
  it('are still known by id, so old workouts keep their names', () => {
    expect(EXIDX[merged.id]).toBe(merged)
    expect(EXIDX[hidden.id]).toBe(hidden)
  })

  it('are left out of the lists', () => {
    const ids = new Set(allExercises({}).map(e => e.id))
    expect(ids.has(merged.id)).toBe(false)
    expect(ids.has(hidden.id)).toBe(false)
    expect(ids.has(merged.mi)).toBe(true)
    expect(SHOWN_CATALOGUE.every(e => !isRetiredEx(e))).toBe(true)
    expect(isRetiredEx(merged) && isRetiredEx(hidden)).toBe(true)
  })

  it('send an incoming id to the exercise that replaced it, and leave a hidden one alone', () => {
    expect(canonicalExId(merged.id)).toBe(merged.mi)
    expect(canonicalExId(hidden.id)).toBe(hidden.id)
    expect(canonicalExId(merged.mi)).toBe(merged.mi)
  })

  it('a search for the old name finds the keeper', () => {
    const hits = searchExercises(SHOWN_CATALOGUE, merged.n).map(e => e.id)
    expect(hits).toContain(merged.mi)
  })

  it('a balance role naming a merged exercise also reads the keeper', () => {
    const role = { id: 'r', exerciseIds: [merged.id] }
    expect(exerciseIdsFor({}, { id: 't', roles: [role] }, role)).toEqual([merged.id, merged.mi])
  })
})
