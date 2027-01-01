// Test fixture: mounts the real components so the browser suite can drive them.
import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Menu, Modal, Sheet, ConfirmDialog, Tooltip, Popover, UserMenu, WorkspaceSwitcher } from '../src/index'

function App() {
  const [sheet, setSheet] = useState(false)
  const [conf, setConf] = useState(false)
  const [ws, setWs] = useState('1')
  const [form, setForm] = useState(false)
  const [text, setText] = useState('')
  return (
    <div>
      <Menu label="more" trigger={<button id="mbtn">more</button>}
        items={[{ label: 'Rename', onSelect() {} }, { label: 'Disabled', disabled: true }, { type: 'separator' }, { label: 'Delete', danger: true, onSelect: () => setConf(true) }]} />
      <button id="sbtn" onClick={() => setSheet(true)}>sheet</button>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="S" side="bottom"><button id="s1">one</button><button id="s2">two</button></Sheet>
      <ConfirmDialog open={conf} onCancel={() => setConf(false)} onConfirm={() => setConf(false)} title="Delete?" confirmLabel="Delete poster" danger>sure</ConfirmDialog>
      <button id="fbtn" onClick={() => setForm(true)}>form</button>
      <Modal open={form} onClose={() => { document.body.dataset.closedWith = text; setForm(false) }} title="F"><input id="finput" value={text} onChange={e => setText(e.target.value)} /></Modal>
      <WorkspaceSwitcher workspaces={[{ id: '1', name: 'A' }, { id: '2', name: 'B' }]} activeId={ws} onSwitch={setWs} />
      <UserMenu name="Ming" onSignOut={() => { document.title = 'signedout' }} />
      <Popover label="p" trigger={<button id="pbtn">pop</button>}>hello</Popover>
      <Tooltip label="tip"><button id="tbtn">t</button></Tooltip>
      <span id="ws">{ws}</span>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)

// LinkProvider: NavLinks must render through the app's link component.
import { NavLinks, LinkProvider } from '../src/index'
const Custom = (p: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a data-custom-link="1" {...p} />
const host = document.createElement('div'); host.id = 'linkhost'; document.body.appendChild(host)
createRoot(host).render(<LinkProvider value={Custom}><NavLinks items={[{ label: 'x', href: '/x', current: true }]} /></LinkProvider>)

// WaitPanel: one with time-estimated stages, one with real progress + cancel.
import { WaitPanel } from '../src/index'
const wh = document.createElement('div'); wh.id = 'waithost'; document.body.appendChild(wh)
createRoot(wh).render(<>
  <WaitPanel title="正在撰写文稿" stages={['一', '二', '三', '四']} expectedSeconds={4} notes={['a', 'b']} />
  <div id="wait2"><WaitPanel title="Recording" lang="en" progress={0.5} detail="6 of 12" onCancel={() => { document.body.dataset.cancelled = '1' }} /></div>
</>)

// WhatsNew: mounted by the suite at the end (it opens a modal that takes focus).
import { WhatsNew } from '../src/index'
;(window as unknown as { mountNews: (ttl: number) => void }).mountNews = (ttl: number) => {
  const nh = document.createElement('div'); document.body.appendChild(nh)
  createRoot(nh).render(<WhatsNew id="t1" until={Date.now() + ttl} notes={[{ title: '学员：选名字', body: 'b', illustration: '/x.svg' }]} />)
}

// SiteHeader: with a title, the logo opens gpgb.app in a new tab and the title is the app's home; without one the logo is the home link.
import { SiteHeader } from '../src/index'
const hh = document.createElement('div'); hh.id = 'headerhost'; document.body.appendChild(hh)
createRoot(hh).render(<>
  <div id="h-app"><SiteHeader logoSrc="/x.png" title="百川归海" href="/home" /></div>
  <div id="h-portal"><SiteHeader logoSrc="/x.png" homeLabel="大道大商 首页" /></div>
</>)
