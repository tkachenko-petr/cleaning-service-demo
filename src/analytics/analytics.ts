const goals = ['calculator_open', 'calculator_complete', 'request_form_open', 'request_success'] as const
type Goal = typeof goals[number]

// Local adapter: synchronous counters only. No queue, script loader or event payloads.
export function createAnalytics(permitted: () => boolean) {
  const counts = new Map<Goal, number>()
  return {
    count(goal: Goal) { return counts.get(goal) ?? 0 },
    track(goal: Goal) {
      if (arguments.length !== 1 || !goals.includes(goal) || !permitted()) return false
      if (goal !== 'request_success' && counts.has(goal)) return false
      counts.set(goal, (counts.get(goal) ?? 0) + 1)
      return true
    },
  }
}
