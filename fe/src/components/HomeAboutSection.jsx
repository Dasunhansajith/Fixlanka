import { useState } from 'react'
import aboutFixlankaImg from '../assets/about-fixlanka.jpg'

function HomeAboutSection({ onBrowseServices, onOpenFaq }) {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <>
      <section className="home-about-grid" aria-label="About FixLanka">
        <div className="home-about-media">
          <img
            src={aboutFixlankaImg}
            alt="Verified FixLanka technician ready with smartphone and toolkit"
            loading="lazy"
          />
        </div>

        <div className="home-about-card">
          <div className="home-about-copy">
            <h2>About Us</h2>
            <p>
              FixLanka is Sri Lanka&apos;s first locally-built digital platform that connects homes
              and businesses with verified technicians across plumbing, electrical, AC, carpentry,
              vehicle care &amp; more — with live GPS tracking, direct chat, and trusted quality
              every day!
            </p>
          </div>

          <div className="home-about-footer">
            <button
              type="button"
              className="home-about-learn-btn"
              onClick={() => setModalOpen(true)}
            >
              <span>Learn More</span>
              <span aria-hidden="true">&rarr;</span>
            </button>
          </div>
        </div>
      </section>

      {modalOpen && (
        <div
          className="home-about-modal-backdrop"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="home-about-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-fixlanka-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="home-about-modal-head">
              <div>
                <span className="home-about-pill">SRI LANKA&apos;S 1ST TECHNICIAN NETWORK</span>
                <h3 id="about-fixlanka-title">About FixLanka</h3>
              </div>
              <button
                type="button"
                className="home-about-close-btn"
                onClick={() => setModalOpen(false)}
                aria-label="Close About FixLanka"
              >
                &times;
              </button>
            </div>

            <p className="home-about-modal-desc">
              Built in Sri Lanka for Sri Lankan households and skilled tradespeople, FixLanka makes
              finding reliable help simple, transparent, and fast — from urgent repairs to planned
              renovations across all 25 districts.
            </p>

            <div className="home-about-highlights">
              <div className="home-about-stat">
                <strong>25 Districts</strong>
                <span>Islandwide GPS coverage &amp; nearby discovery</span>
              </div>
              <div className="home-about-stat">
                <strong>Verified Pros</strong>
                <span>NIC-checked technicians approved by FixLanka Admin</span>
              </div>
              <div className="home-about-stat">
                <strong>Direct Chat &amp; Calls</strong>
                <span>Share photos, files, and call or WhatsApp directly</span>
              </div>
              <div className="home-about-stat">
                <strong>12+ Services</strong>
                <span>Plumbing, Electrical, AC, Carpentry, Vehicle &amp; more</span>
              </div>
            </div>

            <div className="home-about-modal-actions">
              <button
                type="button"
                className="home-about-secondary-btn"
                onClick={() => {
                  setModalOpen(false)
                  if (onOpenFaq) onOpenFaq()
                }}
              >
                View FAQ
              </button>
              <button
                type="button"
                className="home-promo-cta"
                onClick={() => {
                  setModalOpen(false)
                  if (onBrowseServices) onBrowseServices()
                }}
              >
                Browse Services &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default HomeAboutSection
