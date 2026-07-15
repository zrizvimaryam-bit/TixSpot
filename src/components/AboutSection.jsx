import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView } from 'framer-motion'
import { Clapperboard, MapPin, Ticket, Users } from 'lucide-react'

const STATS = [
  { icon: Clapperboard, value: 500, suffix: '+', label: 'Screens partnered' },
  { icon: MapPin, value: 45, suffix: '+', label: 'Cities covered' },
  { icon: Ticket, value: 2.4, suffix: 'M+', label: 'Tickets booked', decimals: 1 },
  { icon: Users, value: 98, suffix: '%', label: 'Happy moviegoers' },
]

function StatCounter({ value, suffix, decimals = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(v) {
        setDisplay(v)
      },
    })
    return () => controls.stop()
  }, [inView, value])

  return (
    <span ref={ref} className="font-display text-4xl tracking-wide text-paper sm:text-5xl">
      {display.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      <span className="text-marquee-gold">{suffix}</span>
    </span>
  )
}

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.08, ease: 'easeOut' },
  }),
}

export default function AboutSection() {
  return (
    <section className="border-t border-ink-line">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <p className="text-xs uppercase tracking-widest2 text-marquee-gold">About TixSpot</p>
          <h2 className="mt-2 font-display text-3xl tracking-wide sm:text-4xl">
            Built for people who just want a good seat
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-paper/60 sm:text-base">
            TixSpot pulls together showtimes from theaters across the country so you can compare
            screens, formats, and prices in one place — then lock in your seats in a few taps.
            No ticket counters, no guessing which show is sold out.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-4">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.4 }}
              whileHover={{ y: -4 }}
              className="ticket flex flex-col items-center gap-2 px-4 py-6 text-center"
            >
              <stat.icon size={20} className="mb-1 text-marquee-gold" />
              <StatCounter value={stat.value} suffix={stat.suffix} decimals={stat.decimals || 0} />
              <p className="text-xs text-paper/50 sm:text-sm">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
