import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import './App.css'

const OBJECTS = [
  { id: 'learn', emoji: '📄', label: 'learning backpack', style: { top: 60,    left: 80  }, keywords: ['learn', 'read', 'study'] },
  { id: 'wish',  emoji: '⭐', label: 'wish jar',          style: { top: 60,    right: 80 }, keywords: [] },
  { id: 'tasks', emoji: '🟨', label: 'sticky notes',      style: { bottom: 60, left: 80  }, keywords: ['should', 'need', 'buy', 'do'] },
  { id: 'grow',  emoji: '🌱', label: 'ideas to grow',     style: { bottom: 60, right: 80 }, keywords: ['build', 'create', 'start', 'idea'] },
]

function classify(text) {
  const t = text.toLowerCase()
  if (['learn', 'read', 'study'].some(w => t.includes(w)))        return 'learn'
  if (['should', 'need', 'buy', 'do'].some(w => t.includes(w)))   return 'tasks'
  if (['build', 'create', 'start', 'idea'].some(w => t.includes(w))) return 'grow'
  return 'wish'
}

let tokenId = 0

export default function App() {
  const [input, setInput]   = useState('')
  const [tokens, setTokens] = useState([])
  const [counts, setCounts] = useState({ wish: 0, learn: 0, tasks: 0, grow: 0 })
  const [pops, setPops]     = useState({})
  const emojiRefs = useRef({})
  const anchorRef = useRef(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!input.trim()) return

    const targetId = classify(input)
    const targetEl = emojiRefs.current[targetId]
    const anchorEl = anchorRef.current
    if (!targetEl || !anchorEl) return

    const tRect = targetEl.getBoundingClientRect()
    const aRect = anchorEl.getBoundingClientRect()

    const startX = aRect.left + aRect.width  / 2
    const startY = aRect.top  + aRect.height / 2
    const dx = (tRect.left + tRect.width  / 2) - startX
    const dy = (tRect.top  + tRect.height / 2) - startY

    const id = ++tokenId
    setTokens(prev => [...prev, { id, text: input, startX, startY, dx, dy, targetId }])
    setInput('')

    setTimeout(() => {
      setCounts(c => ({ ...c, [targetId]: c[targetId] + 1 }))
      setPops(p => ({ ...p, [targetId]: true }))
      setTokens(prev => prev.filter(t => t.id !== id))
      setTimeout(() => setPops(p => ({ ...p, [targetId]: false })), 400)
    }, 1250)
  }

  return (
    <div className="app">

      {/* Corner emoji objects */}
      {OBJECTS.map(obj => (
        <div key={obj.id} className="emoji-object" style={obj.style}>
          <motion.span
            ref={el => emojiRefs.current[obj.id] = el}
            className="emoji"
            animate={pops[obj.id] ? { scale: [1, 1.5, 1] } : { scale: 1 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            {obj.emoji}
          </motion.span>
          <div className="emoji-label">{obj.label}</div>
          {counts[obj.id] > 0 && (
            <div className="count">×{counts[obj.id]}</div>
          )}
        </div>
      ))}

      {/* Center prompt */}
      <div className="center">
        <p className="prompt">What's your idea today?</p>
        <form onSubmit={handleSubmit}>
          <input
            className="idea-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Type something and press Enter…"
            autoFocus
          />
        </form>
        <div ref={anchorRef} className="anchor" />
      </div>

      {/* Flying tokens */}
      {tokens.map(token => (
        <motion.div
          key={token.id}
          className="token"
          style={{ left: token.startX - 60, top: token.startY - 18 }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{
            x: [0, token.dx * 0.5, token.dx],
            y: [0, -110,           token.dy],
            opacity: [1, 1, 0],
            scale:   [1, 0.95, 0.5],
          }}
          transition={{ duration: 1.2, times: [0, 0.42, 1], ease: 'easeInOut' }}
        >
          {token.text}
        </motion.div>
      ))}

    </div>
  )
}
