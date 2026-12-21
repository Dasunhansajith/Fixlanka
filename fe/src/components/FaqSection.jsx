import { useMemo, useState } from 'react'

const FAQ_TABS = [
  'All',
  'General',
  'Booking & Services',
  'Trust & Safety',
  'For Technicians',
  'Contact & Support',
]

const FAQ_ITEMS = [
  {
    id: 1,
    category: 'General',
    q: 'What is FixLanka?',
    a: 'FixLanka is Sri Lanka’s locally-built digital platform that connects households and businesses with verified technicians across all 25 districts using live GPS matching, direct calls, and real-time chat.',
  },
  {
    id: 2,
    category: 'General',
    q: 'How does FixLanka work?',
    a: 'Choose a service category from Home, share your live location, view nearby verified technicians with route distance and ETA on the map, send a request, and coordinate directly in Activity or Messages until the job is marked Done with a proof photo.',
  },
  {
    id: 3,
    category: 'General',
    q: 'What services are available on FixLanka?',
    a: 'FixLanka covers 12+ categories: Plumbing, Electrical Services, AC & Air Conditioning, Carpentry, Painting, Masonry & Tiling, Appliance Repair, Construction & Renovation, Cleaning Services, Gardening & Landscaping, Vehicle Services, and CCTV & Security Systems.',
  },
  {
    id: 4,
    category: 'Booking & Services',
    q: 'How do I find technicians near me?',
    a: 'Select any service category on the Home screen and allow GPS location access. FixLanka detects your live location and displays nearby verified technicians sorted by distance and estimated travel time.',
  },
  {
    id: 5,
    category: 'Booking & Services',
    q: 'How do I request a service?',
    a: 'Inside your chosen service category, review a technician’s experience, ratings, and completed work photos, then click Pick & Request to send an instant job request.',
  },
  {
    id: 6,
    category: 'Booking & Services',
    q: 'Can I compare multiple quotations?',
    a: 'You can browse multiple verified technicians in your area, view their experience, portfolios, and ratings side by side, and discuss scope and pricing directly before proceeding.',
  },
  {
    id: 7,
    category: 'Booking & Services',
    q: 'Can I cancel or reschedule a booking?',
    a: 'Once a request is accepted, you can use the Call, WhatsApp, or Messages options in your Activity tab to quickly coordinate schedule changes or cancellations directly with your technician.',
  },
  {
    id: 8,
    category: 'Booking & Services',
    q: 'Can I request emergency services?',
    a: 'Yes. Pick the Nearest online technician shown with the shortest live ETA on the map and message or call them immediately as soon as your request is accepted.',
  },
  {
    id: 9,
    category: 'Trust & Safety',
    q: 'Are technicians verified?',
    a: 'Yes. Every technician submits NIC identity details, profile photos, and skill information through the 4-step Become a Technician process and is reviewed by FixLanka Admin before receiving a Verified badge.',
  },
  {
    id: 10,
    category: 'Trust & Safety',
    q: 'How is my personal information protected?',
    a: 'Your account is protected with secure token authentication, and your phone number and location are shared only for coordinating the active service requests you approve.',
  },
  {
    id: 11,
    category: 'Trust & Safety',
    q: 'What if I am not satisfied with a service?',
    a: 'Technicians must attach a completed work proof photo when finishing a job. If anything is unresolved, you can message the technician directly or contact FixLanka support with your job details.',
  },
  {
    id: 12,
    category: 'Trust & Safety',
    q: 'Can I rate and review a technician?',
    a: 'Technician ratings and completed work counts are displayed right on their profile card so customers can confidently select trusted professionals.',
  },
  {
    id: 13,
    category: 'For Technicians',
    q: 'How can I become a technician?',
    a: 'Click Apply now on the Become a Technician banner on the Home dashboard and complete the 4-step application covering Personal Details, Professional Details, Services & Location, and Verification.',
  },
  {
    id: 14,
    category: 'For Technicians',
    q: 'What documents are required for verification?',
    a: 'You need your Sri Lankan NIC number, a clear NIC / identity document upload, a technician profile photo, and optionally professional certificates or photos of previous work.',
  },
  {
    id: 15,
    category: 'For Technicians',
    q: 'How long does technician approval take?',
    a: 'Applications are reviewed by FixLanka Admin. Once approved, your Verified badge appears automatically and customer requests start appearing in your dashboard.',
  },
  {
    id: 16,
    category: 'For Technicians',
    q: 'Can I offer multiple services?',
    a: 'Yes. In Step 03 (Services & Location) of your application, you can choose multiple service categories and districts across Sri Lanka, and handle up to 3 ongoing jobs simultaneously.',
  },
  {
    id: 17,
    category: 'Contact & Support',
    q: 'How can I contact FixLanka support?',
    a: 'You can reach FixLanka support anytime at support@fixlanka.lk for account assistance, booking help, or technician onboarding inquiries.',
  },
  {
    id: 18,
    category: 'Contact & Support',
    q: 'How do I report a problem?',
    a: 'Email support@fixlanka.lk with the service category, date/time, and a screenshot from your Activity or Messages thread so our team can inspect and resolve the issue quickly.',
  },
  {
    id: 19,
    category: 'Contact & Support',
    q: 'How do I submit a complaint?',
    a: 'Send your booking reference, counterpart name, and supporting chat photos or files to support@fixlanka.lk. All service complaints are reviewed directly by FixLanka administrators.',
  },
  {
    id: 20,
    category: 'Contact & Support',
    q: 'How can I provide feedback or suggestions?',
    a: 'We welcome ideas from customers and technicians across Sri Lanka. Share your feedback or new feature suggestions anytime at support@fixlanka.lk.',
  },
]

function FaqSection() {
  const [activeTab, setActiveTab] = useState('All')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState(1)

  const countsByTab = useMemo(() => {
    const map = { All: FAQ_ITEMS.length }
    FAQ_TABS.slice(1).forEach((tab) => {
      map[tab] = FAQ_ITEMS.filter((item) => item.category === tab).length
    })
    return map
  }, [])

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    return FAQ_ITEMS.filter((item) => {
      const matchesTab = activeTab === 'All' || item.category === activeTab
      const matchesQuery =
        !q ||
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      return matchesTab && matchesQuery
    })
  }, [activeTab, query])

  const handleSelectTab = (tab) => {
    setActiveTab(tab)
    const firstMatch = FAQ_ITEMS.find((item) => tab === 'All' || item.category === tab)
    setOpenId(firstMatch ? firstMatch.id : null)
  }

  return (
    <section className="dash-section">
      <div className="faq-header-card">
        <div className="faq-header-top">
          <div>
            <span className="faq-eyebrow">HELP CENTER</span>
            <h2 className="dash-page-title">Frequently Asked Questions</h2>
            <p className="notif-sub">
              Everything you need to know about booking, safety, technician verification, and support on FixLanka.
            </p>
          </div>

          <div className="faq-search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.5" y1="16.5" x2="21" y2="21" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions..."
              aria-label="Search FAQ"
            />
          </div>
        </div>

        <div className="faq-filter-tabs" role="tablist" aria-label="FAQ categories">
          {FAQ_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={`faq-filter-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => handleSelectTab(tab)}
            >
              <span>{tab}</span>
              <span className="faq-tab-count">{countsByTab[tab]}</span>
            </button>
          ))}
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="dash-panel">
          <p className="dash-empty-text">
            No questions matched &ldquo;{query}&rdquo;. Try another keyword or switch category.
          </p>
        </div>
      ) : (
        <div className="dash-faq-list">
          {visibleItems.map((item) => {
            const expanded = openId === item.id
            return (
              <div
                key={item.id}
                className={`dash-faq-item ${expanded ? 'expanded' : ''}`}
              >
                <button
                  type="button"
                  className="dash-faq-q"
                  onClick={() => setOpenId(expanded ? null : item.id)}
                  aria-expanded={expanded}
                >
                  <div className="faq-q-left">
                    <span className="faq-num-badge">
                      {String(item.id).padStart(2, '0')}
                    </span>
                    <span className="faq-q-text">{item.q}</span>
                    {activeTab === 'All' && (
                      <span className="faq-cat-pill">{item.category}</span>
                    )}
                  </div>
                  <span className="faq-toggle-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                      {expanded ? (
                        <polyline points="18 15 12 9 6 15" />
                      ) : (
                        <polyline points="6 9 12 15 18 9" />
                      )}
                    </svg>
                  </span>
                </button>
                {expanded && <p className="dash-faq-a">{item.a}</p>}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default FaqSection
