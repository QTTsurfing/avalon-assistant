// The event log contains only things players observed at the physical table.
export const SETUPS = {
  5:  { red: 2, sizes: [2, 3, 2, 3, 3] },
  6:  { red: 2, sizes: [2, 3, 4, 3, 4] },
  7:  { red: 3, sizes: [2, 3, 3, 4, 4] },
  8:  { red: 3, sizes: [3, 4, 4, 5, 5] },
  9:  { red: 3, sizes: [3, 4, 4, 5, 5] },
  10: { red: 4, sizes: [3, 4, 4, 5, 5] }
}

export const seats = n => Array.from({ length: n }, (_, i) => i + 1)
export const threshold = (n, round) => n >= 7 && round === 4 ? 2 : 1
export const passes = (n, yes) => yes.length * 2 > n

function check(ok, message) {
  if (!ok) throw new Error(message)
}
function validTeam(n, team) {
  return Array.isArray(team) && new Set(team).size === team.length &&
    team.every(id => Number.isInteger(id) && id >= 1 && id <= n)
}

export function fresh(n = 7, leader = 1, names = []) {
  check(Number.isInteger(n) && SETUPS[n] && validTeam(n, [leader]), '人数或队长座位无效')
  return {
    version: 1, n, leader, team: [], history: [],
    names: seats(n).map(id => names[id - 1] || ''),
    marks: seats(n).map(() => ''), notes: seats(n).map(() => '')
  }
}

// A proposal keeps its own leader, since the user may correct the next leader.
export function summary(game) {
  const { n, history } = game
  const quests = []
  let blue = 0, red = 0, rejected = 0, pending = null, hit = null
  for (const event of history) {
    if (event.kind === 'proposal') {
      if (event.approved) pending = event
      else rejected++
    } else if (event.kind === 'quest') {
      const failed = event.fails >= threshold(n, quests.length + 1)
      quests.push({ ...pending, fails: event.fails, failed })
      if (failed) red++
      else blue++
      rejected = 0
      pending = null
    } else if (event.kind === 'assassination') {
      hit = event.hit
    }
  }
  let stage = pending ? 'quest' : 'team'
  let winner = '', reason = ''
  if (rejected >= 5 || red >= 3 || hit !== null) {
    stage = 'ended'
    winner = hit === false ? 'blue' : 'red'
    reason = rejected === 5 ? '连续五次组队被否决' : red === 3 ? '三次任务失败' :
      hit ? '刺客命中梅林' : '刺客未命中梅林'
  } else if (blue === 3) stage = 'assassination'
  const round = quests.length + (stage === 'team' || stage === 'quest' ? 1 : 0)
  return { blue, red, rejected, quests, pending, round, stage, winner, reason,
    size: SETUPS[n].sizes[round - 1], need: threshold(n, round) }
}

export function selectSeat(game, id) {
  const { stage, size } = summary(game)
  check(stage === 'team' && validTeam(game.n, [id]), '当前不能更改队伍')
  const team = game.team.includes(id) ? game.team.filter(p => p !== id) :
    [...game.team, id].sort((a, b) => a - b)
  check(team.length <= size, '队伍已满，先点已选头像移出队员')
  return { ...game, team }
}

export function propose(game, result) {
  const { stage, size, round, rejected } = summary(game)
  const { n, leader, team } = game
  check(stage === 'team', '当前不能提交队伍')
  check(team.length === size && validTeam(n, team), '请选满 ' + size + ' 名不同队员')
  const yes = Array.isArray(result) ? [...result] : null
  check(yes ? validTeam(n, yes) : typeof result === 'boolean', '请核对赞成票')
  const approved = yes ? passes(n, yes) : result
  const entry = { kind: 'proposal', team: [...team], leader, yes, approved, round, attempt: rejected + 1 }
  return { ...game, history: [...game.history, entry], team: approved ? team : [],
    leader: approved || rejected === 4 ? leader : leader % n + 1 }
}

export function scoreQuest(game, fails) {
  const { stage, size, round } = summary(game)
  check(stage === 'quest', '请先记录组队投票')
  check(Number.isInteger(fails) && fails >= 0 && fails <= Math.min(size, SETUPS[game.n].red), '请核对失败票数')
  const next = { ...game, history: [...game.history, { kind: 'quest', round, fails }],
    leader: game.leader % game.n + 1, team: [] }
  check(candidates(next).length > 0, '失败票与之前的出征记录矛盾，请核对人数、队员和票数')
  return next
}

export function finish(game, hit) {
  check(summary(game).stage === 'assassination' && typeof hit === 'boolean', '当前不能记录刺杀')
  return { ...game, history: [...game.history, { kind: 'assassination', hit }] }
}

export function undo(game) {
  check(game.history.length, '还没有可撤销的记录')
  const history = game.history.slice(0, -1)
  const last = game.history.at(-1)
  if (last.kind === 'assassination') return { ...game, history }
  const proposal = last.kind === 'quest' ? history.at(-1) : last
  return { ...game, history, team: [...proposal.team], leader: proposal.leader }
}

function combinations(pool, k) {
  const result = []
  function choose(start, current) {
    if (current.length === k) {
      result.push([...current])
      return
    }
    for (let i = start; i <= pool.length - k + current.length; i++) {
      current.push(pool[i])
      choose(i + 1, current)
      current.pop()
    }
  }
  choose(0, [])
  return result
}

function overlap(team, red) {
  return team.filter(p => red.includes(p)).length
}

// A failed card certifies one evil player. A success card provides no exclusion.
// Approval patterns, subjective suspicions, and the leader are never hard evidence.
export function candidates(game, marks = []) {
  const { n } = game
  const { quests } = summary(game)
  return combinations(seats(n), SETUPS[n].red).filter(red =>
    marks.every((mark, i) => mark === 'red' ? red.includes(i + 1) :
      mark === 'blue' ? !red.includes(i + 1) : true) &&
    quests.every(q => overlap(q.team, red) >= q.fails))
}

export function coverage(team, options) {
  if (!options.length) return null
  const counts = options.map(red => overlap(team, red))
  return { min: Math.min(...counts), max: Math.max(...counts), clean: counts.filter(v => v === 0).length }
}

export function bestTeams(game, options) {
  if (!options.length) return []
  const { size } = summary(game)
  const teams = combinations(seats(game.n), size).map(team => ({ team, ...coverage(team, options) }))
  // Favor more compatible all-blue compositions, then the lowest worst-case exposure.
  teams.sort((a, b) => b.clean - a.clean || a.max - b.max || a.min - b.min)
  const best = teams[0]
  return teams.filter(t => t.clean === best.clean && t.max === best.max && t.min === best.min)
}
