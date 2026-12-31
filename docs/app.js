import { SETUPS, seats, threshold, passes, fresh, summary, selectSeat, propose, scoreQuest, finish,
  undo, candidates, coverage, bestTeams } from './engine.js'
import { icon, crown, insignia, dial, shield } from './art.js'

const $ = selector => document.querySelector(selector)
const storageKey = 'avalon-assistant.v1'
const sheet = $('#sheet')
const chinese = ['零', '一', '二', '三', '四', '五']
const roman = ['I', 'II', 'III', 'IV', 'V']
const labels = { proposal: '组队投票', quest: '任务结果', assassination: '刺杀结果' }
const range = (min, max) => min === max ? String(min) : `${min}–${max}`
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;')
const numberList = ids => ids.length ? ids.join('、') + ' 号' : '无人'
const name = id => escape(game.names[id - 1] || `${id} 号`)
const seatLabel = id => game.names[id - 1] ? `${id} · ${name(id)}` : name(id)
const portrait = id => `<span aria-hidden="true" class="portrait" style="--x:${(id - 1) % 5 * 25}%;--y:${id > 5 ? 100 : 0}%"></span>`
const button = (action, label, value = '', cls = '', extra = '') =>
  `<button type="button" data-action="${action}" data-value="${value}" class="${cls}" ${extra}>${label}</button>`
const pressed = flag => `aria-pressed="${flag}"`
const primary = (action, label, value = '', extra = '') => button(action, label, value, 'primary', extra)
const muted = text => `<p class="muted">${text}</p>`
const subtitle = text => `<h3>${text}</h3>`

function storageError(text) {
  $('#storageError').textContent = text
  $('#storageError').hidden = false
}
function load() {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return fresh()
    const g = JSON.parse(raw)
    if (g.version === 1 && Number.isInteger(g.n) && SETUPS[g.n] &&
      [g.names, g.marks, g.notes].every(list => Array.isArray(list) && list.length === g.n &&
        list.every(x => typeof x === 'string')) &&
      Array.isArray(g.history) && Array.isArray(g.team) && summary(g).size) return g
  } catch { /* Storage may be unavailable in a private browser. */ }
  storageError('未能读取上次记录，本局已从空白圆桌开始。')
  return fresh()
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(game))
    $('#storageError').hidden = true
  } catch { storageError('浏览器无法保存，请保持本页打开。') }
}

let game = load()
let tab = 'analysis'
let modal = ''
let toastId
function toast(text) {
  clearTimeout(toastId)
  $('#toast').textContent = text
  $('#toast').classList.add('visible')
  toastId = setTimeout(() => $('#toast').classList.remove('visible'), 2400)
}

const time = { duration: 180, left: 180, end: 0 }
function refreshTime() {
  if (time.end) {
    time.left = Math.max(0, Math.ceil((time.end - Date.now()) / 1000))
    if (time.left === 0) {
      time.end = 0
      toast('本次发言时间已到')
    }
  }
  const formatted = [Math.floor(time.left / 60), time.left % 60].map(t => String(t).padStart(2, '0')).join(':')
  if ($('#time b').textContent !== formatted) $('#time b').textContent = formatted
  const action = time.end ? '暂停计时' : '开始计时'
  if ($('#toggleTimer').title !== action) {
    $('#toggleTimer').innerHTML = icon(time.end ? 'pause' : 'play', 14)
    $('#toggleTimer').setAttribute('aria-label', action)
    $('#toggleTimer').title = action
  }
  $('.timer').classList.toggle('urgent', time.left <= 10)
}
function resetTime(seconds = time.duration) {
  Object.assign(time, { duration: seconds, left: seconds, end: 0 })
  refreshTime()
}
function toggleTime() {
  if (!time.left) time.left = time.duration
  time.end = time.end ? 0 : Date.now() + time.left * 1000
  refreshTime()
}
setInterval(() => { if (time.end) refreshTime() }, 300)

function update(next) {
  game = next
  save()
  render()
}

function progress(s) {
  const current = s.stage === 'quest' || s.stage === 'team'
  $('#progress').innerHTML = `
    <div class="heading">
      <h2>${icon('flag')}任务进度</h2>
      <div class="score">
        <span class="blue">${icon('shield', 17)}蓝方 <b>${s.blue}</b></span>
        <em>:</em>
        <span class="red"><b>${s.red}</b> 红方${icon('swords', 17)}</span>
      </div>
    </div>
    <div class="track">
    ${SETUPS[game.n].sizes.map((size, i) => {
      const quest = s.quests[i]
      const double = threshold(game.n, i + 1) === 2
      const tone = quest ? (quest.failed ? 'red' : 'blue') : current && s.round === i + 1 ? 'active' : ''
      const desc = `第${i + 1}轮，${size}人，${double ? '两张' : '一张'}失败票才失败${quest ? quest.failed ? '，失败' : '，成功' : ''}`
      return button('mission', `${shield(roman[i], tone, double)}<span>${size} 人</span>`, i + 1, 'mission ' + tone,
        `title="${desc}" aria-label="${desc}"`)
    }).join('')}
    </div>
    <div class="rejects ${s.rejected >= 4 ? 'red' : ''}">
      <span>${s.rejected === 4 ? '再否决一次红方胜' : s.rejected === 5 ? '组队失败' : '连续否决'}</span>
      <span class="gems" aria-hidden="true">${seats(5).map(i => `<i class="${i <= s.rejected ? 'on' : ''}"></i>`).join('')}</span>
      <span>${s.rejected} / 5</span>
    </div>`
}

function roundTable(s) {
  const { n, leader, team } = game
  const active = s.stage === 'team' || s.stage === 'quest'
  $('#board').dataset.count = n
  const intro = s.stage === 'team' ? (team.length === s.size ? '队伍已选好' : '点击头像组队') :
    s.stage === 'quest' ? '等待任务结果' : s.stage === 'assassination' ? '等待刺杀结果' : s.reason
  const title = active ? `第${chinese[s.round]}轮` : s.stage === 'assassination' ? '刺杀阶段' :
    s.winner === 'blue' ? '蓝方胜利' : '红方胜利'
  $('#center').innerHTML = `${insignia}<div class="round-title ${s.winner}">${title}</div>
    <div class="filigree"><i></i></div><p>${intro}</p>
    ${active ? `<div class="team-count">已选 <b>${team.length}</b> / ${s.size} 人</div>` : ''}`
  $('#players').innerHTML = seats(n).map(id => {
    const angle = (id - 1) * 2 * Math.PI / n
    const x = 50 + 39 * Math.sin(angle), y = 50 - 39 * Math.cos(angle)
    const isLead = id === leader && active
    const selected = team.includes(id)
    const nickname = name(id)
    return button('seat',
      `${isLead ? crown : ''}<span class="frame">${portrait(id)}</span>
      <span class="nameplate">${game.names[id - 1] ? `<small>${id}</small>` : ''}<span>${nickname}</span></span>
      ${selected ? `<span class="selected-tick">${icon('check', 16)}</span>` : ''}`,
      id, `seat ${isLead ? 'captain' : ''} ${selected ? 'selected' : ''}`,
      `style="left:${x}%;top:${y}%" ${pressed(selected)} aria-label="${seatLabel(id)}${isLead ? '，队长' : ''}"`)
  }).join('')
  $('#leader').innerHTML = `${icon('crown', 18)}队长 ${leader} 号${s.stage === 'team' ? icon('down', 14) : ''}`
  $('#leader').disabled = s.stage !== 'team'
}

function proposal(s) {
  const area = $('#proposal')
  const slots = game.team.map(id => button('seat',
    `${portrait(id)}<span>${seatLabel(id)}</span>${s.stage === 'team' ? icon('x', 16) : ''}`,
    id, 'slot filled', s.stage === 'team' ? `aria-label="移出 ${seatLabel(id)}"` : 'disabled')).join('')
  if (s.stage === 'team' || s.stage === 'quest') {
    const team = s.stage === 'team'
    const full = game.team.length === s.size
    const open = Array.from({ length: s.size - game.team.length }, () =>
      button('pick', icon('plus', 21), '', 'slot empty', 'aria-label="添加出征队员"')).join('')
    area.innerHTML = `<div class="heading"><h2>${icon('users')}出征队伍 <small>${game.team.length} / ${s.size}</small></h2>
      ${team ? button('clear', '清空', '', 'quiet', game.team.length ? '' : 'disabled') : '<span class="blue">提案已通过</span>'}</div>
      <div class="slots count-${s.size}">${slots}${open}</div>
      ${primary(team ? (full ? 'vote' : 'pick') : 'result',
        (team ? icon('tally', 20) + '记录组队投票' : icon('flag') + '记录任务结果') + icon('arrow', 19))}`
  } else if (s.stage === 'assassination') {
    area.innerHTML = `<h2>${icon('swords')}刺杀阶段</h2>${muted('三次任务成功。请在线下完成刺杀，再记录结果。')}
      ${primary('assassinate', '记录刺杀结果' + icon('arrow'))}`
  } else {
    area.innerHTML = `<h2 class="${s.winner}">${icon('crown')}${s.winner === 'blue' ? '蓝方' : '红方'}胜利</h2>
      ${muted(s.reason + '。可在对局记录中复盘。')}${primary('new', icon('plus') + '再开一局')}`
  }
}

function records() {
  const entries = []
  for (const e of game.history) {
    if (e.kind === 'proposal') entries.push({ ...e })
    else if (e.kind === 'quest') entries.at(-1).fails = e.fails
    else entries.push(e)
  }
  return entries
}
function recordRow(e) {
  if (e.kind === 'assassination') return `<div class="log-row"><b>刺杀结果</b> · ${e.hit ? '命中梅林' : '未命中梅林'}</div>`
  const mission = e.fails !== undefined
  const failed = mission && e.fails >= threshold(game.n, e.round)
  const vote = e.yes ? `赞成 ${e.yes.length} 票 · ${numberList(e.yes)}<br>反对 ${game.n - e.yes.length} 票 · ${numberList(seats(game.n).filter(i => !e.yes.includes(i)))}` :
    (e.approved ? '组队通过' : '组队否决') + ' · 未记个人票型'
  return `<div class="log-row"><div class="heading"><b>第 ${e.round} 轮 · 提案 ${e.attempt}</b>
    <strong class="${mission ? failed ? 'red' : 'blue' : ''}">${mission ? (failed ? '失败' : '成功') + ' · ' + e.fails + ' 张失败票' :
      e.approved ? '待记任务' : '已否决'}</strong></div>
    <div>队长 ${e.leader} 号　出征 ${numberList(e.team)}</div>
    <div class="muted">${vote}</div></div>`
}

function notebook() {
  $('#tabs').innerHTML = button('tab', icon('compass') + '推理助手', 'analysis', '', pressed(tab === 'analysis')) +
    button('tab', icon('history') + '对局记录', 'history', '', pressed(tab === 'history'))
  if (tab === 'history') {
    const log = records().reverse()
    $('#page').innerHTML = log.length ?
      `<div class="recent">${recordRow(log[0])}</div>${button('log', '查看全部记录' + icon('more', 15), '', 'detail')}` :
      `<div class="empty-log">${icon('scroll', 30)}<span>记下第一支队伍的投票后，在这里复盘。</span></div>`
    return
  }
  // Only use public evidence on the board. Never leak a private mark to spectators.
  const options = candidates(game)
  const info = coverage(game.team, options)
  const hasEvidence = summary(game).quests.some(q => q.fails)
  const hint = game.team.length ?
    (info.min > 0 ? `这队至少有 ${info.min} 名红方。` : info.max === 0 ? '按公开记录，已选队员都在蓝方。' :
      `已选队员中，红方可能有 ${range(info.min, info.max)} 人。`) :
    hasEvidence ? '查看哪些座位一定在红方，或比较不同队伍。' : '记录失败票或标记已知阵营，缩小推理范围。'
  $('#page').innerHTML = `<button data-action="analysis" class="insight">
      <span>公开信息下有 <b>${options.length}</b> 种红方组合</span>
      <span class="muted">${hint}</span>
      <span class="detail">${icon('lock', 15)}个人推理与笔记 ${icon('more', 15)}</span></button>`
}

function render() {
  const s = summary(game)
  const focused = document.activeElement?.dataset
  $('#size').innerHTML = `${icon('users', 16)}${game.n} 人局${icon('down', 14)}`
  $('#undo').disabled = !game.history.length
  progress(s)
  roundTable(s)
  proposal(s)
  notebook()
  if (focused?.action === 'seat' && !sheet.open) {
    document.querySelector(`.seat[data-value="${Number(focused.value)}"]`)?.focus({ preventScroll: true })
  }
}

function openSheet(kind, title, body) {
  const changed = modal !== kind
  modal = kind
  $('#dialogTitle').textContent = title
  $('#sheetBody').innerHTML = body
  $('#error').hidden = true
  if (!sheet.open) sheet.showModal()
  if (changed) sheet.scrollTop = 0
}
function closeSheet() {
  modal = ''
  sheet.close()
  $('#sheetBody').replaceChildren()
}
function warn(message) {
  if (sheet.open) {
    $('#error').hidden = false
    $('#error').textContent = message
    $('#error').scrollIntoView({ block: 'nearest' })
  } else toast(message)
}
function chooseGrid(action, selected, n = game.n) {
  return `<div class="choice-grid">${seats(n).map(id => button(action,
    portrait(id) + `<span>${seatLabel(id)}</span>` + (selected.includes(id) ? icon('check', 16) : ''),
    id, 'option', pressed(selected.includes(id)))).join('')}</div>`
}
let setup, draft, yes, failCount, personal, personalTab, suggestion
function settings() {
  const { n, leader } = setup
  const conf = SETUPS[n]
  const changed = n !== game.n
  const clears = changed || setup.restart
  const dirty = game.team.length || game.history.length || game.notes.some(Boolean) || game.marks.some(Boolean)
  openSheet('setup', setup.restart ? '新对局' : '人数与队长', `
    ${subtitle('对局人数')}
    <div class="segments">${[5,6,7,8,9,10].map(i => button('count', i, i, '', pressed(n === i))).join('')}</div>
    <div class="stat-line"><span class="blue">蓝方 ${n - conf.red} 人</span><span class="red">红方 ${conf.red} 人</span></div>
    ${muted('五轮出征人数　' + conf.sizes.join(' / ') + (n >= 7 ? '<br>第四轮需两张失败票，其他轮次一张即失败。' : '<br>每轮一张失败票即失败。'))}
    ${clears || summary(game).stage === 'team' ? `<div class="heading"><h3>${clears ? '首任' : '当前'}队长</h3>
      ${button('random', icon('shuffle', 17) + '随机', '', 'detail')}</div>
      <div class="numbers">${seats(n).map(i => button('start-leader', i, i, '', pressed(leader === i))).join('')}</div>` : ''}
    ${clears && game.names.some(Boolean) ? `<label class="keep"><input type="checkbox" id="keep" ${setup.keep ? 'checked' : ''}>沿用座位昵称</label>` : ''}
    ${clears && dirty ? '<p class="warning">开新局会清空本局投票、任务和私人笔记，无法撤销。</p>' : ''}
    ${primary('apply-setup', clears ? (dirty ? '确认清空并开新局' : '开始新对局') : '保存设置')}`)
}

function chooseTeam() {
  const { size } = summary(game)
  openSheet('pick', `选择出征队员 · ${draft.length} / ${size}`, `
    ${chooseGrid('pick-seat', draft)}
    ${primary('apply-team', draft.length === size ? '下一步 · 记录组队投票' : '保存已选队员')}`)
}

function voting(detailed) {
  const s = summary(game)
  const accepted = passes(game.n, yes)
  openSheet('vote', '记录组队投票', `
    <div class="summary-line">第 ${s.round} 轮 · 第 ${s.rejected + 1} 次提案 · 队长 ${game.leader} 号<br>出征　${numberList(game.team)}</div>
    <div class="segments">${button('vote-mode', '只记结果', 'quick', '', pressed(!detailed))}
      ${button('vote-mode', '逐人记票', 'detail', '', pressed(detailed))}</div>
    ${s.rejected === 4 ? '<p class="warning">已连续否决四次，再否决一次红方胜利。</p>' : ''}
    ${detailed ? `<div class="heading"><h3>点选投赞成票的人</h3>${button('invert', '反选', '', 'detail')}</div>
      ${muted('未选中的人计为反对，平票按否决记录。')}
      ${chooseGrid('yes', yes)}
      <div class="stat-line"><b class="blue">赞成 ${yes.length}</b><b class="red">反对 ${game.n - yes.length}</b></div>
      ${primary('save-vote', '确认记录 · 组队' + (accepted ? '通过' : '否决'), 'detail')}` :
    `${muted('线下投票结束后，记下多数人的选择。平票算否决。')}
      <div class="duo">${button('save-vote', icon('x') + '否决', 'no', 'negative')}
      ${button('save-vote', icon('check') + '通过', 'yes', 'positive')}</div>`}`)
}

function result() {
  const s = summary(game)
  const done = s.need <= failCount
  const choices = Array.from({ length: Math.min(SETUPS[game.n].red, s.size) + 1 }, (_, i) => i)
  openSheet('result', '记录任务结果', `
    <div class="summary-line">第 ${s.round} 轮 · 出征 ${numberList(game.team)}</div>
    ${subtitle('共有几张失败票？')}
    ${muted(s.need === 2 ? '本轮需要至少两张失败票才失败。一张失败票也会参与推理。' : '本轮只要有一张失败票，任务就失败。')}
    <div class="segments tall">${choices.map(i => button('fails', i + ' 张', i, '', pressed(i === failCount))).join('')}</div>
    ${failCount !== null ? `<div class="outcome ${done ? 'red' : 'blue'}">${icon(done ? 'x' : 'check')}任务${done ? '失败' : '成功'}</div>` : ''}
    ${primary('save-result', '保存任务结果', '', failCount === null ? 'disabled' : '')}`)
}

function mission(round) {
  const need = threshold(game.n, round)
  const size = SETUPS[game.n].sizes[round - 1]
  const logs = records().filter(r => r.round === round)
  openSheet('mission', `第${chinese[round]}轮任务`, `
    <div class="summary-line">${size} 人出征 · ${need === 2 ? '至少两张失败票才失败' : '一张失败票即失败'}</div>
    ${logs.length ? logs.map(recordRow).join('') : muted('这一轮还没有投票记录。')}
    ${button('rules', icon('book') + '查看完整人数表', '', 'detail')}`)
}

function showNames() {
  openSheet('names', '座位昵称', `${muted('按顺时针填写，最多 6 个字符。留空显示座位号。')}
    <div class="name-fields">${seats(game.n).map(id => `<label>${portrait(id)}${id} 号<input id="name-${id}" maxlength="6" autocomplete="off" value="${escape(game.names[id - 1])}" placeholder="昵称"></label>`).join('')}</div>
    ${primary('save-names', '保存昵称')}`)
}

function rules() {
  openSheet('rules', '规则速查', `
    <div class="summary-line">${game.n} 人局 · <span class="blue">${game.n - SETUPS[game.n].red} 蓝</span> / <span class="red">${SETUPS[game.n].red} 红</span> · 至少 ${Math.floor(game.n / 2) + 1} 票赞成才通过</div>
    <p>线下发身份、讨论和投票。点圆桌头像选队员，投票后记录结果。王冠标记队长，点下方「队长」可调整。</p>
    ${subtitle('各轮出征人数')}
    <table class="chart"><thead><tr>${['人数','蓝 / 红', ...roman].map(h => `<th>${h}</th>`).join('')}</tr></thead>
    <tbody>${Object.entries(SETUPS).map(([n, conf]) => `<tr class="${Number(n) === game.n ? 'current' : ''}"><th>${n}</th><td>${n - conf.red} / ${conf.red}</td>
      ${conf.sizes.map((v, i) => `<td>${v}${threshold(n, i + 1) === 2 ? '*' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>
    ${muted('* 盾牌上的 ×2 表示本轮要有两张失败票才会失败。')}
    ${subtitle('组队与任务')}
    <p>队长可选自己。全员投票，赞成过半才出征。平票或反对过半都要换下一位队长。同一轮连续否决五次，红方获胜。</p>
    <p>出征时蓝方只能投成功，红方可投成功或失败。通常一张失败票就会使任务失败。只有 7 人及以上的第四轮需要两张。</p>
    ${subtitle('何时结束')}
    <p>累计三次任务失败，红方获胜。累计三次成功，进入刺杀阶段。刺客指中梅林则红方翻盘，否则蓝方获胜。</p>
    <details><summary>常见身份的可见信息</summary>
      <p>梅林能看到除莫德雷德以外的红方。派西维尔看到梅林与莫甘娜，但无法直接分辨两人。</p>
      <p>通常红方互认，奥伯伦与其余红方彼此不可见。刺客负责最后指认梅林。忠臣没有额外视野。</p>
    </details>
    <details><summary>记录、隐私与离线使用</summary>
      <p>投票、昵称、标记与笔记只保存在当前浏览器。主圆桌只用公开结果推理。私人面板没有密码保护，共用设备前请关闭。清除站点数据会删除记录。</p>
      <p>首次在线打开并缓存后可以离线使用。可在 Safari 分享菜单里添加到主屏幕，或在 Chrome 菜单中安装。</p>
    </details>`)
}

const markLabels = { '': '未知', blue: '确定蓝', red: '确定红', trust: '偏信', suspect: '存疑' }
function privatePanel() {
  const { marks, notes } = personal
  const options = candidates(game, marks)
  const selected = coverage(game.team, options)
  const total = options.length
  const canUse = summary(game).stage === 'team'
  let content
  if (personalTab === 'notes') {
    content = `${muted('只有「确定蓝」「确定红」参与计算。「偏信」「存疑」和笔记只供自己参考。')}
      <div class="mark-list">${seats(game.n).map(id => `<div class="mark-row">
        <div class="heading"><span class="who">${portrait(id)}${seatLabel(id)}</span>
        <select aria-label="${id} 号阵营标记" class="${marks[id - 1]}" data-mark="${id}">
        ${Object.entries(markLabels).map(([value, label]) => `<option value="${value}" ${value === marks[id - 1] ? 'selected' : ''}>${label}</option>`).join('')}
        </select></div><input data-note="${id}" maxlength="160" autocomplete="off" aria-label="${id} 号笔记" placeholder="记下发言、票型或疑点…" value="${escape(notes[id - 1])}"></div>`).join('')}</div>
      ${button('clear-marks', '清除阵营标记，保留笔记', '', 'detail')}`
  } else if (personalTab === 'teams') {
    const best = bestTeams(game, options)
    const pick = best.length ? best[suggestion % best.length] : null
    content = `${muted('优先列出在更多组合中全蓝的队伍。若数量相同，先比较可能的红方人数上限，再比较下限。')}
      ${!canUse ? muted('下一次组队时可比较队伍。') : !pick ? '' : `
        <div class="summary-line">有 ${best.length} 支并列队伍<br><b>${numberList(pick.team)}</b>
          <p>在 ${total} 种组合中，有 ${pick.clean} 种能让这支队伍全蓝。队内红方人数为 ${range(pick.min, pick.max)}。</p></div>
        ${best.length > 1 ? button('next-suggestion', icon('shuffle', 17) + '换一队', '', 'detail') : ''}
        ${primary('use-team', '选用这支队伍')}`}
      ${game.team.length && selected ? muted(`当前已选 ${numberList(game.team)}，其中有 ${range(selected.min, selected.max)} 名红方。能让已选玩家全蓝的组合有 ${selected.clean} 种。`) : ''}`
  } else {
    content = total ? `${muted('下表统计每个座位在多少种可行组合中是红方。组合数量不等于身份概率。')}
      ${seats(game.n).map(id => {
        const count = options.filter(side => side.includes(id)).length
        const label = count === total ? '确定红' : count === 0 ? '确定蓝' : `${count} / ${total}`
        return `<div class="distribution"><span class="who">${portrait(id)}${seatLabel(id)}</span>
          <span class="rail"><i style="width:${count / total * 100}%"></i></span>
          <b class="${count === total ? 'red' : count === 0 ? 'blue' : ''}">${label}</b></div>`
      }).join('')}
      <details><summary>查看全部红方组合（${total}）</summary><div class="combinations">${options.map(ids => `<span>${numberList(ids)}</span>`).join('')}</div></details>
      <details><summary>如何推理</summary>
        <p>按本局红方人数列出所有座位组合。每张失败票都至少需要一名不同的红方队员，即使该轮任务成功也算。投成功的也可能是红方。</p>
        <p>删去与出征结果或个人确定标记矛盾的组合。赞成和反对票只供复盘。这里没有假设玩家的投票习惯，各种组合出现的实际机会可能不同。</p>
      </details>` : ''
  }
  const scroll = modal === 'analysis' ? sheet.scrollTop : 0
  openSheet('analysis', '个人推理与笔记', `
    <div class="segments">${[['notes','座位标记'], ['options','阵营分析'], ['teams','组队参考']].map(([key, label]) =>
      button('personal-tab', label, key, '', pressed(personalTab === key))).join('')}</div>
    <div class="private-stats">${icon('lock', 15)}<span>仅本机自动保存</span><b>${total} 种红方组合</b></div>
    ${!total ? '<p class="warning">已知阵营与人数或任务记录矛盾。请检查座位标记。</p>' : ''}
    ${content}`)
  sheet.scrollTop = scroll
}

function storePersonal() {
  game.marks = [...personal.marks]
  game.notes = [...personal.notes]
  save()
}
sheet.addEventListener('change', event => {
  const id = event.target.dataset.mark
  if (id) {
    personal.marks[id - 1] = event.target.value
    storePersonal()
    privatePanel()
  }
  if (event.target.id === 'keep') setup.keep = event.target.checked
})
sheet.addEventListener('input', event => {
  const id = event.target.dataset.note
  if (id) {
    personal.notes[id - 1] = event.target.value
    storePersonal()
  }
})

function handle(action, value) {
  const id = Number(value)
  const state = summary(game)
  switch (action) {
    case 'close': closeSheet(); break
    case 'rules': rules(); break
    case 'time':
      openSheet('timer', '发言计时', `${muted('选择新时长后重新计时。')}
        <div class="segments">${[60, 120, 180, 300].map(s => button('duration', s / 60 + ' 分钟', s, '', pressed(time.duration === s))).join('')}</div>`)
      break
    case 'duration': resetTime(id); closeSheet(); break
    case 'toggle-timer': toggleTime(); break
    case 'reset-timer': resetTime(); break
    case 'size':
    case 'new':
      setup = { restart: action === 'new', n: game.n, leader: action === 'new' ? 1 : game.leader, keep: true }
      settings()
      break
    case 'count': setup.n = id; if (setup.leader > id) setup.leader = 1; settings(); break
    case 'random': setup.leader = 1 + Math.floor(Math.random() * setup.n); settings(); break
    case 'start-leader': setup.leader = id; settings(); break
    case 'apply-setup':
      if (setup.restart || setup.n !== game.n) {
        tab = 'analysis'
        resetTime()
        update(fresh(setup.n, setup.leader, setup.keep ? game.names : []))
      } else if (state.stage === 'team') update({ ...game, leader: setup.leader })
      closeSheet()
      break
    case 'names': showNames(); break
    case 'save-names':
      update({ ...game, names: seats(game.n).map(i => $('#name-' + i).value.trim()) })
      closeSheet()
      break
    case 'leader':
      openSheet('leader', '选择当前队长', chooseGrid('set-leader', [game.leader]))
      break
    case 'set-leader': update({ ...game, leader: id }); closeSheet(); break
    case 'seat':
      if (state.stage === 'team') update(selectSeat(game, id))
      else if (state.stage === 'quest') handle('result')
      else handle('log')
      break
    case 'clear': update({ ...game, team: [] }); break
    case 'pick': draft = [...game.team]; chooseTeam(); break
    case 'pick-seat': draft = selectSeat({ ...game, team: draft }, id).team; chooseTeam(); break
    case 'apply-team':
      update({ ...game, team: draft })
      if (draft.length === state.size) handle('vote')
      else closeSheet()
      break
    case 'vote': yes = []; voting(false); break
    case 'vote-mode': voting(value === 'detail'); break
    case 'yes':
      yes = yes.includes(id) ? yes.filter(v => v !== id) : [...yes, id].sort((a, b) => a - b)
      voting(true)
      break
    case 'invert': yes = seats(game.n).filter(i => !yes.includes(i)); voting(true); break
    case 'save-vote':
      update(propose(game, value === 'detail' ? yes : value === 'yes'))
      if (summary(game).stage === 'quest') handle('result')
      else {
        closeSheet()
        toast(state.rejected === 4 ? '连续五次否决，红方获胜' : `提案被否决，轮到 ${game.leader} 号组队`)
      }
      break
    case 'result': failCount = null; result(); break
    case 'fails': failCount = id; result(); break
    case 'save-result':
      update(scoreQuest(game, failCount))
      closeSheet()
      toast(`第${chinese[state.round]}轮任务${failCount >= state.need ? '失败' : '成功'}`)
      break
    case 'assassinate':
      openSheet('assassination', '记录刺杀结果',
        `${muted('刺客在线下指认了梅林吗？')}<div class="duo">${button('finish', '未命中 · 蓝胜', 'no', 'positive')}${button('finish', '命中 · 红胜', 'yes', 'negative')}</div>`)
      break
    case 'finish': update(finish(game, value === 'yes')); closeSheet(); break
    case 'mission': mission(id); break
    case 'undo': {
      const last = game.history.at(-1)
      openSheet('undo', '撤销' + labels[last.kind] + '？',
        `${recordRow(records().at(-1))}${muted('将回到这条记录之前，保留昵称和私人笔记。')}
          <div class="duo">${button('close', '取消', '', 'secondary')}${primary('confirm-undo', '确认撤销')}</div>`)
      break
    }
    case 'confirm-undo': update(undo(game)); closeSheet(); toast('已撤销上一条记录'); break
    case 'tab': tab = value; notebook(); break
    case 'log':
      openSheet('log', '对局记录', `${muted('按时间从早到晚排列。座位号与圆桌一致。')}${records().map(recordRow).join('')}`)
      break
    case 'analysis':
      personal = { marks: [...game.marks], notes: [...game.notes] }
      personalTab = game.marks.some(Boolean) || state.quests.some(q => q.fails) ? 'options' : 'notes'
      suggestion = 0
      privatePanel()
      break
    case 'personal-tab': personalTab = value; suggestion = 0; sheet.scrollTop = 0; privatePanel(); break
    case 'clear-marks': personal.marks.fill(''); storePersonal(); privatePanel(); break
    case 'next-suggestion': suggestion++; privatePanel(); break
    case 'use-team': {
      const choices = bestTeams(game, candidates(game, personal.marks))
      update({ ...game, team: choices[suggestion % choices.length].team })
      closeSheet()
      break
    }
  }
}

document.addEventListener('click', event => {
  const target = event.target.closest('button[data-action]')
  if (!target || target.disabled) return
  try { handle(target.dataset.action, target.dataset.value) }
  catch (error) { warn(error.message) }
})
sheet.addEventListener('click', event => {
  if (event.target !== sheet) return
  const r = sheet.getBoundingClientRect()
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeSheet()
})
sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet() })
document.addEventListener('visibilitychange', () => {
  if (document.hidden && modal === 'analysis') closeSheet()
  refreshTime()
})
window.addEventListener('storage', e => {
  if (e.key !== storageKey) return
  if (sheet.open) closeSheet()
  game = load()
  render()
  toast('已同步其他标签页的记录')
})

document.querySelectorAll('[data-icon]').forEach(i => { i.outerHTML = icon(i.dataset.icon) })
$('#engraving').innerHTML = dial()
refreshTime()
render()
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {
  storageError('离线缓存未能启用，当前仍可在线使用。')
})
