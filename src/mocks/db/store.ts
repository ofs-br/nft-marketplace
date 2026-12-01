export interface MockDb {
  schemaVersion: number
  scenario: string
}

export function createInitialDb(scenario = 'happy-path'): MockDb {
  return {
    schemaVersion: 1,
    scenario,
  }
}

export let db = createInitialDb()

export function resetMockState(scenario = 'happy-path') {
  db = createInitialDb(scenario)
}
