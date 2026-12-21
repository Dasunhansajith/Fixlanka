import { useEffect, useState } from 'react'
import bannerTechnicianImg from '../assets/banner-technician.jpg'
import bannerTrustedImg from '../assets/banner-trusted.jpg'
import bannerUrgentImg from '../assets/banner-urgent.jpg'

function HomePromoBanners({ isVerifiedTech, onBecomeTech, onViewActivity, onFindHelp }) {
  const [activeIndex, setActiveIndex] = useState(0)

  const slides = [
    {
      id: 'urgent',
      bgImage: bannerUrgentImg,
      alt: 'Customer booking a nearby FixLanka technician',
      brand: 'FIXLANKA',
      titleLine1: 'Need Help',
      titleLine2: 'Urgently?',
      titleLine2Accent: true,
      subtitle: 'Find nearby technicians in just a few clicks.',
      ctaLabel: 'Find Help Now →',
      onClick: onFindHelp,
    },
    {
      id: 'skills',
      bgImage: bannerTechnicianImg,
      alt: 'Smiling Sri Lankan FixLanka technicians',
      brand: 'FIXLANKA',
      titleLine1: 'Your Skills.',
      titleLine2: 'More Opportunities.',
      titleLine2Accent: true,
      subtitle: 'Connect with customers and grow your business.',
      ctaLabel: isVerifiedTech ? 'View Ongoing Jobs →' : 'Become a Technician →',
      onClick: isVerifiedTech ? onViewActivity : onBecomeTech,
    },
    {
      id: 'trusted',
      bgImage: bannerTrustedImg,
      alt: 'Happy FixLanka customer holding smartphone',
      brand: 'FIXLANKA',
      titleLine1: 'Find Trusted',
      titleLine2: 'Technicians Near You',
      titleLine2Accent: false,
      subtitle: 'Get expert help for your everyday repairs.',
      ctaLabel: 'Find Now →',
      onClick: onFindHelp,
    },
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % 3)
    }, 4200)
    return () => clearInterval(timer)
  }, [])

  return (
    <div
      className="home-promo-carousel"
      aria-label="FixLanka highlights"
    >
      <div
        className="home-promo-track"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`home-promo-slide ${activeIndex === idx ? 'active' : ''}`}
          >
            <img
              src={slide.bgImage}
              alt={slide.alt}
              className="home-promo-bg"
              loading="lazy"
            />
            <div className="home-promo-card">
              <span className="home-promo-brand">{slide.brand}</span>
              <h3 className="home-promo-title">
                <span>{slide.titleLine1}</span>
                <span className={slide.titleLine2Accent ? 'accent' : ''}>
                  {slide.titleLine2}
                </span>
              </h3>
              <p className="home-promo-sub">{slide.subtitle}</p>
              <button
                type="button"
                className="home-promo-cta"
                onClick={slide.onClick}
              >
                {slide.ctaLabel}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="home-promo-dots" role="tablist" aria-label="Banner slides">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={activeIndex === idx}
            aria-label={`Show banner ${idx + 1}`}
            className={`home-promo-dot ${activeIndex === idx ? 'active' : ''}`}
            onClick={() => setActiveIndex(idx)}
          />
        ))}
      </div>
    </div>
  )
}

export default HomePromoBanners
