// Runs in the page. Drives the real React components. Results go to #o as PASS/FAIL lines.
const wait = ms => new Promise(r => setTimeout(r, ms))
// Polls until cond() is true (up to ms). Focus moves happen in rAF, so fixed sleeps are flaky.
const until = async (cond, ms = 1500) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (cond()) return true; await wait(20) } return cond() }
const R = []
const ok = (n, c) => R.push((c ? 'PASS ' : 'FAIL ') + n)
const key = (k, sh) => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, shiftKey: !!sh }))
const $ = s => document.querySelector(s)
const $$ = s => [...document.querySelectorAll(s)]
;(async () => {
  try {
    await wait(200)
    const mb = $('#mbtn'); mb.focus(); mb.click(); await wait(100)
    const menu = $('[role=menu]')
    ok('menu opens', !!menu && mb.getAttribute('aria-expanded') === 'true')
    ok('aria-controls set', mb.getAttribute('aria-controls') === menu.id)
    ok('click-open focuses first item', await until(() => document.activeElement.textContent === 'Rename'))
    key('ArrowDown'); ok('arrow skips disabled -> Delete', await until(() => document.activeElement.textContent === 'Delete'))
    key('ArrowDown'); ok('arrow wraps -> Rename', await until(() => document.activeElement.textContent === 'Rename'))
    key('End'); ok('end -> Delete', await until(() => document.activeElement.textContent === 'Delete'))
    key('Home'); ok('home -> Rename', await until(() => document.activeElement.textContent === 'Rename'))
    key('Escape'); ok('esc closes menu + refocuses trigger', await until(() => !$('[role=menu]') && document.activeElement === mb))

    mb.click(); await wait(50); $$('[role=menuitem]')[2].click(); await wait(80)
    const dlg = $('.ds-modal')
    ok('menu item opens confirm', !!dlg && dlg.textContent.includes('Delete poster'))
    ok('focus inside dialog', await until(() => dlg.contains(document.activeElement)))
    const bs = [...dlg.querySelectorAll('button')]; bs[bs.length - 1].focus(); key('Tab'); ok('dialog tab loops forward', document.activeElement === bs[0])
    bs[0].focus(); key('Tab', true); ok('dialog shift-tab loops back', document.activeElement === bs[bs.length - 1])
    ok('scroll locked', document.body.style.overflow === 'hidden')
    key('Escape'); await wait(80); ok('esc closes dialog', !$('.ds-modal')); ok('scroll unlocked', document.body.style.overflow !== 'hidden')

    const sb = $('#sbtn'); sb.focus(); sb.click(); await wait(80)
    const sheet = $('.ds-sheet-root')
    ok('sheet open and not inert', sheet.dataset.open === 'true' && !sheet.inert)
    ok('focus moves into sheet', await until(() => sheet.contains(document.activeElement)))
    key('Escape')
    ok('esc closes sheet (inert)', await until(() => sheet.dataset.open === 'false' && sheet.inert))
    ok('focus restored to opener', await until(() => document.activeElement === sb))

    const ws = $$('[aria-haspopup=menu]').find(b => (b.getAttribute('aria-label') || '').startsWith('工作区'))
    ws.click(); await wait(50)
    const items = $$('[role=menuitemradio]')
    ok('workspace radios, active checked', items.length === 2 && items[0].getAttribute('aria-checked') === 'true')
    items[1].click(); await wait(80)
    ok('switch callback fires and menu closes', $('#ws').textContent === '2' && !$('[role=menu]'))

    const um = $$('[aria-haspopup=menu]').find(b => (b.getAttribute('aria-label') || '').includes('Ming')); um.click(); await wait(50)
    $$('[role=menuitem]').find(x => x.textContent.includes('退出')).click(); await wait(50)
    ok('user menu sign out fires', document.title === 'signedout')

    $('#pbtn').click(); await wait(50); ok('popover opens', !!$('.ds-popover-body'))
    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(50)
    ok('popover closes on outside click', !$('.ds-popover-body'))
    ok('LinkProvider: NavLinks use the app link component + aria-current', !!document.querySelector('#linkhost a[data-custom-link][aria-current=page]'))
    ok('tooltip wired via aria-describedby', $('#tbtn').getAttribute('aria-describedby') === $('[role=tooltip]').id)
    const w1 = $('#waithost .ds-wait'), w2 = $('#wait2 .ds-wait')
    ok('wait: indeterminate ring has no valuenow', !!w1 && !w1.querySelector('[role=progressbar]').hasAttribute('aria-valuenow'))
    ok('wait: first stage current at start', w1.querySelector('[aria-current=step]')?.textContent === '一')
    ok('wait: real progress sets valuenow', w2.querySelector('[role=progressbar]').getAttribute('aria-valuenow') === '50')
    ok('wait: detail replaces usual note', w2.textContent.includes('6 of 12'))
    ok('wait: live status names the stage', w1.querySelector('[role=status]').textContent === '正在撰写文稿：一')
    ok('wait: breath cue in zh', w1.querySelector('.ds-wait-cue').textContent === '吸')
    w2.querySelector('button').click(); ok('wait: cancel fires', document.body.dataset.cancelled === '1')
    ok('wait: stages advance with time', await until(() => w1.querySelector('[aria-current=step]')?.textContent !== '一', 4000))
    // an inline onClose is new on every render: typing must not restart the focus trap, and Esc must call the latest one
    const fb = $('#fbtn'); fb.focus(); fb.click(); await until(() => $('.ds-modal')?.contains(document.activeElement))
    const fi = $('#finput'); fi.focus()
    for (const v of ['a', 'ab']) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(fi, v); fi.dispatchEvent(new Event('input', { bubbles: true })); await wait(80) }
    ok('typing in a dialog keeps focus', fi.value === 'ab' && document.activeElement === fi)
    key('Escape'); ok('esc calls the latest onClose', await until(() => !$('.ds-modal')) && document.body.dataset.closedWith === 'ab')
    ok('dialog restores focus to opener', await until(() => document.activeElement === fb))

    localStorage.removeItem('gpgb.news.t1')
    window.mountNews(-1); await wait(150)
    ok('news: past until stays closed', !document.querySelector('.ds-modal'))
    window.mountNews(60000)
    ok('news: opens with title 新功能', await until(() => document.querySelector('.ds-modal h2')?.textContent === '新功能'))
    const nm = document.querySelector('.ds-modal')
    ok('news: 不再显示 ticked by default', nm.querySelector('input[type=checkbox]').checked)
    ok('news: illustration masked + hidden', nm.querySelector('.ds-illus').style.getPropertyValue('--illus').includes('/x.svg') && nm.querySelector('.ds-illus').getAttribute('aria-hidden') === 'true')
    ;[...nm.querySelectorAll('button')].find(b => b.textContent === '知道了').click()
    ok('news: close remembers it', await until(() => !document.querySelector('.ds-modal')) && !!localStorage.getItem('gpgb.news.t1'))
  } catch (e) { R.push('FAIL error: ' + e.message) }
  document.getElementById('o').textContent = R.join('\n'); document.title = 'done'
})()
