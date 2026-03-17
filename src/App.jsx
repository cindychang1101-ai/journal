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
  if (['learn', 'read', 'study'].some(w => t.includes(w)))          return 'learn'
  if (['should', 'need', 'buy', 'do'].some(w => t.includes(w)))     return 'tasks'
  if (['build', 'create', 'start', 'idea'].some(w => t.includes(w))) return 'grow'
  return 'wish'
}

let uid = 0

export default function App() {
  const [input, setInput]   = useState('')
  const [tokens, setTokens] = useState([])
  const [counts, setCounts] = useState({ wish: 0, learn: 0, tasks: 0, grow: 0 })
  const [pops, setPops]     = useState({})
  const [bursts, setBursts] = useState([])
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

    const startX  = aRect.left + aRect.width  / 2
    const startY  = aRect.top  + aRect.height / 2
    const targetX = tRect.left + tRect.width  / 2
    const targetY = tRect.top  + tRect.height / 2
    const dx = targetX - startX
    const dy = targetY - startY

    const id = ++uid
    setTokens(prev => [...prev, { id, text: input, startX, startY, dx, dy, targetX, targetY }])
    setInput('')

    setTimeout(() => {
      setCounts(c => ({ ...c, [targetId]: c[targetId] + 1 }))
      setPops(p => ({ ...p, [targetId]: true }))
      setBursts(prev => [...prev, { id: ++uid, targetX, targetY }])
      setTokens(prev => prev.filter(t => t.id !== id))
      setTimeout(() => setPops(p => ({ ...p, [targetId]: false })), 600)
    }, 1300)
  }

  return (
    <div className="app">

      {/* Corner emoji objects */}
      {OBJECTS.map(obj => (
        <div key={obj.id} className="emoji-object" style={obj.style}>
          <motion.span
            ref={el => emojiRefs.current[obj.id] = el}
            className="emoji"
            animate={pops[obj.id] ? { scale: [1, 1.7, 0.85, 1.15, 1] } : { scale: 1 }}
            transition={pops[obj.id]
              ? { duration: 0.55, times: [0, 0.25, 0.55, 0.75, 1], ease: 'easeOut' }
              : { duration: 0.3 }
            }
          >
            {obj.emoji}
          </motion.span>
          <div className="emoji-label">{obj.label}</div>
          {counts[obj.id] > 0 && (
            <motion.div
              key={counts[obj.id]}
              className="count"
              initial={{ scale: 2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
            >
              ×{counts[obj.id]}
            </motion.div>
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
          initial={{ scale: 0, opacity: 0, rotate: 0 }}
          animate={{
            x:       [0,   token.dx * 0.22, token.dx * 0.7, token.dx],
            y:       [0,   -165,            -140,            token.dy],
            scale:   [0,   1.08,             1,              0.35],
            opacity: [0,   1,                1,              0],
            rotate:  [0,  -9,                5,              0],
          }}
          transition={{ duration: 1.3, times: [0, 0.14, 0.72, 1], ease: 'easeInOut' }}
        >
          {token.text}
        </motion.div>
      ))}

      {/* Landing ripple bursts */}
      {bursts.map(burst => (
        <motion.div
          key={burst.id}
          className="burst"
          style={{ left: burst.targetX - 36, top: burst.targetY - 36 }}
          initial={{ scale: 0.2, opacity: 0.6 }}
          animate={{ scale: 3, opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          onAnimationComplete={() => setBursts(prev => prev.filter(b => b.id !== burst.id))}
        />
      ))}

    </div>
  )
}
