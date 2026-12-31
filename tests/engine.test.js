import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, propose, scoreQuest, finish, undo, summary, candidates, coverage, bestTeams,
  selectSeat, seats, SETUPS, threshold } from '../docs/engine.js'

const choose = (g, ids = seats(summary(g).size)) => ids.reduce(selectSeat, g)
const play = (g, fails, team) => scoreQuest(propose(choose(g, team), true), fails)

test('all six table sizes and fourth-quest exception', () => {
  for (const n of seats(10).slice(4)) {
    const g = fresh(n)
    assert.equal(candidates(g).length, [10, 15, 35, 56, 84, 210][n - 5])
    assert.equal(SETUPS[n].sizes.join(''), ['23233','23434','23344','34455','34455','34455'][n - 5])
    for (const r of seats(5)) assert.equal(threshold(n, r), n >= 7 && r === 4 ? 2 : 1)
    const r3 = [0, 1, 0].reduce((game, f) => play(game, f), g)
    const r4 = play(r3, 1)
    assert.equal(summary(r4).blue, n >= 7 ? 3 : 2)
    assert.equal(summary(play(r3, 2)).red, 2)
    assert.equal(summary(play(play(r3, 2), 1)).reason, '三次任务失败')
  }
})

test('a tie rejects, votes rotate leaders, a completed quest resets rejections', () => {
  const g = propose(choose(fresh(6, 6)), [2, 3, 4])
  assert.equal(g.leader, 1)
  assert.equal(summary(g).rejected, 1)
  const approved = propose(choose(g), [1, 3, 4, 6])
  assert.equal(summary(approved).pending.attempt, 2)
  assert.equal(approved.leader, 1)
  const next = scoreQuest(approved, 0)
  assert.equal(next.leader, 2)
  assert.equal(summary(next).rejected, 0)
  assert.deepEqual(summary(next).quests[0].yes, [1, 3, 4, 6])
})

test('five consecutive rejections including quick entry and detailed voting', () => {
  let g = fresh(5, 4)
  for (let i = 0; i < 5; i++) g = propose(choose(g), i % 2 ? false : [])
  assert.equal(summary(g).winner, 'red')
  assert.equal(summary(g).quests.length, 0)
  assert.throws(() => selectSeat(g, 1))
  assert.equal(summary(undo(g)).rejected, 4)
  assert.deepEqual(undo(g).team, [1, 2])
  assert.equal(undo(g).leader, 3)
})

test('three successes wait for a separately observed assassination result', () => {
  const g = play(play(play(fresh(10), 0), 0), 0)
  assert.equal(summary(g).stage, 'assassination')
  assert.equal(summary(g).winner, '')
  assert.equal(summary(finish(g, true)).winner, 'red')
  assert.equal(summary(finish(g, false)).winner, 'blue')
  assert.deepEqual(undo(finish(g, false)), g)
  assert.equal(summary(undo(g)).stage, 'quest')
  assert.equal(summary(undo(undo(g))).stage, 'team')
  assert.throws(() => finish(fresh(), true))
})

test('proposals, mission and undo preserve draft, votes and corrected leader', () => {
  const g = choose(fresh(8, 8), [2, 4, 5])
  const yes = propose(g, true)
  assert.deepEqual(undo(yes), g)
  assert.deepEqual(undo(scoreQuest(yes, 1)), yes)
  assert.deepEqual(undo(propose(g, false)), g)
  assert.equal(undo(propose(g, false)).leader, 8)
  assert.equal(summary(scoreQuest(yes, 1)).quests[0].yes, null)
})

test('success does not clear a player, only fails set lower bounds', () => {
  const g = play(fresh(5), 0)
  assert.equal(candidates(g).length, 10)
  const g2 = play(g, 1, [1, 2, 3])
  assert.equal(candidates(g2).length, 9)
  assert.deepEqual(coverage([1, 2, 3], candidates(g2)), { min: 1, max: 2, clean: 0 })
  assert.equal(candidates(g2, ['blue','blue','blue']).length, 0)
  assert.equal(candidates(g2, ['suspect','trust']).length, 9)
  const g3 = play(g2, 2, [1, 2])
  assert.deepEqual(candidates(g3), [[1, 2]])
  assert.deepEqual(bestTeams(g3, candidates(g3))[0].team, [3, 4, 5])
  assert.deepEqual(bestTeams(g3, []), [])
  assert.equal(coverage([1], []), null)
})

test('one fail on a successful fourth quest remains evidence', () => {
  let g = fresh(7)
  for(const f of [0,1,1]) g = play(g, f)
  const after = play(g, 1, [4,5,6,7])
  assert.equal(summary(after).blue, 2)
  assert.ok(!candidates(after).some(c => c.every(p => p <= 3)))
  assert.ok(candidates(after).length < candidates(g).length)
})

test('invalid team, double vote and conflicting public evidence do not change state', () => {
  assert.throws(() => fresh(4))
  assert.throws(() => fresh(7, 9))
  assert.throws(() => selectSeat(choose(fresh()), 4))
  assert.throws(() => propose(fresh(), true))
  assert.throws(() => propose(choose(fresh()), [1,1]))
  assert.throws(() => scoreQuest(fresh(), 0))
  const g = play(fresh(5), 2)
  const pending = propose(choose(g, [3,4,5]), true)
  assert.throws(() => scoreQuest(pending, 1), /矛盾/)
  assert.throws(() => scoreQuest(pending, 3))
  assert.throws(() => scoreQuest(pending, -1))
  assert.throws(() => selectSeat(pending, 2))
  assert.equal(summary(pending).stage, 'quest')
})

test('all three to five mission result paths terminate at the right score', () => {
  for (let n = 5; n <= 10; n++) {
    function branch(g) {
      const s = summary(g)
      if (s.stage === 'team') {
        assert.ok(s.round <= 5)
        for (const f of [0, s.need]) branch(play(g, f))
      } else {
        assert.ok(s.blue === 3 || s.red === 3)
        assert.equal(s.stage, s.blue === 3 ? 'assassination' : 'ended')
        assert.equal(s.quests.length, s.round)
      }
    }
    branch(fresh(n))
  }
})
