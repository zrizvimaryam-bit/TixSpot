import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Percent, Tag, Gift, X } from 'lucide-react'

const OFFERS = [
  { icon: Tag, text: 'Flat 20% off on Tuesday shows — code TUES20' },
  { icon: Gift, text: 'Buy 1 Get 1 on weekend late-night shows' },
  { icon: Percent, text: 'First booking? Get ₹100 off with FIRST100' },
  { icon: Tag, text: 'Combo deal: snacks + drink at 15% off, all week' },
]

// Duplicate the list so the scrolling track can loop seamlessly.
const TRACK = [...OFFERS, ...OFFERS]

export default function PromoTicker() {
  const [dismissed, setDismissed] = useState(false)

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="relative overflow-hidden border-b border-marquee-goldDim/30 bg-marquee-gold text-ink"
        >
          <div className="relative flex items-center overflow-hidden py-1.5 pl-3 pr-9">
            <div className="marquee-track flex shrink-0 items-center gap-10 whitespace-nowrap text-xs font-semibold">
              {TRACK.map((offer, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  <offer.icon size={13} strokeWidth={2.5} />
                  {offer.text}
                </span>
              ))}
            </div>
          </div>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss offers"
            className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-ink/10 hover:bg-ink/20"
          >
            <X size={12} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
