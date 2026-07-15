import { motion } from 'framer-motion'
import { Gift, Percent, Tag, Utensils } from 'lucide-react'

const OFFERS = [
  {
    icon: Percent,
    tag: 'TUES20',
    title: 'Tuesday Bonanza',
    blurb: 'Flat 20% off every showtime, every Tuesday. Automatically applied at checkout.',
    accent: 'from-marquee-gold/25 via-marquee-gold/5 to-transparent',
    iconClass: 'text-marquee-gold',
  },
  {
    icon: Gift,
    tag: 'WKND1G1',
    title: 'Weekend BOGO',
    blurb: 'Buy one ticket, get one free on late-night weekend shows (10 PM onward).',
    accent: 'from-neon-crimson/25 via-neon-crimson/5 to-transparent',
    iconClass: 'text-neon-crimson',
  },
  {
    icon: Tag,
    tag: 'FIRST100',
    title: 'First Booking Bonus',
    blurb: 'New to TixSpot? Take ₹100 off your very first booking, no minimum spend.',
    accent: 'from-stub-teal/25 via-stub-teal/5 to-transparent',
    iconClass: 'text-stub-teal',
  },
  {
    icon: Utensils,
    tag: 'COMBO15',
    title: 'Snack Combo Deal',
    blurb: 'Popcorn + drink combos at 15% off, all week, at every partnered screen.',
    accent: 'from-marquee-gold/25 via-marquee-gold/5 to-transparent',
    iconClass: 'text-marquee-gold',
  },
]

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.07, ease: 'easeOut' },
  }),
}

export default function PromoOffers() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {OFFERS.map((offer, i) => (
          <motion.div
            key={offer.tag}
            custom={i}
            variants={cardVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            whileHover={{ y: -5 }}
            className={`relative overflow-hidden rounded-2xl border border-ink-line bg-gradient-to-br ${offer.accent} bg-ink-card p-5`}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-black/30 ${offer.iconClass}`}>
                <offer.icon size={17} />
              </span>
              <span className="rounded-full border border-white/15 bg-black/20 px-2.5 py-1 font-mono text-[10px] tracking-widest text-paper/70">
                {offer.tag}
              </span>
            </div>
            <h3 className="font-display text-xl tracking-wide text-paper">{offer.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-paper/60">{offer.blurb}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
