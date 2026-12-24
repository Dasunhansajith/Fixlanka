import { useMemo, useState } from 'react'
import { formatNotifTime } from '../utils/notifications'

function NotifTypeIcon({ kind }) {
  if (kind === 'urgent') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" fill="currentColor" fillOpacity="0.18" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    )
  }
  if (kind === 'success') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.16" />
        <path d="m8.5 12.2 2.4 2.4 4.8-5.1" />
      </svg>
    )
  }
  if (kind === 'warning') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.16" />
        <line x1="12" y1="8" x2="12" y2="12.5" />
        <circle cx="12" cy="16" r="0.8" fill="currentColor" />
      </svg>
    )
  }
  if (kind === 'blue') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3.5" y="5" width="17" height="14" rx="3" fill="currentColor" fillOpacity="0.16" />
        <path d="M8 10h8M8 14h5" />
      </svg>
    )
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.14" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  )
}

function NotificationsPanel({
  isVerifiedTech,
  notifications = [],
  readIds = [],
  isAtOngoingLimit = false,
  onMarkRead,
  onMarkAllRead,
  onAcceptJob,
  onDeclineJob,
  onNavigateTab,
  onSelectCategoryAndFind,
}) {
  const [filter, setFilter] = useState('ALL')

  const readSet = useMemo(() => new Set(readIds), [readIds])
  const unreadCount = notifications.filter((n) => !readSet.has(n.id)).length

  const visibleItems = useMemo(() => {
    return notifications.filter((item) => {
      if (filter === 'UNREAD') return !readSet.has(item.id)
      if (filter === 'JOBS') return item.category === 'JOB' || item.category === 'REQUEST'
      return true
    })
  }, [notifications, filter, readSet])

  const handleAction = (item) => {
    if (onMarkRead) onMarkRead(item.id)
    if (item.actionType === 'GOTO_ACTIVITY') {
      onNavigateTab('ACTIVITY')
    } else if (item.actionType === 'GOTO_HOME') {
      onNavigateTab('HOME')
    } else if (item.actionType === 'GOTO_ACCOUNT') {
      onNavigateTab('ACCOUNT')
    } else if (item.actionType === 'FIND_AGAIN' && item.req?.category) {
      onSelectCategoryAndFind(item.req.category)
    }
  }

  return (
    <section className="dash-section">
      <div className="notif-header-bar">
        <div>
          <div className="notif-title-row">
            <h2 className="dash-page-title">Notifications</h2>
            <span className={`notif-role-pill ${isVerifiedTech ? 'tech' : 'cust'}`}>
              {isVerifiedTech ? 'Technician Alerts' : 'Customer Alerts'}
            </span>
            {unreadCount > 0 && (
              <span className="notif-unread-pill">{unreadCount} New</span>
            )}
          </div>
          <p className="notif-sub">
            {isVerifiedTech
              ? 'Incoming customer requests, ongoing job updates, and account verification alerts.'
              : 'Real-time updates when technicians accept, decline, or complete your service requests.'}
          </p>
        </div>

        <div className="notif-header-actions">
          <div className="notif-filter-tabs" role="tablist" aria-label="Filter notifications">
            {[
              { id: 'ALL', label: `All (${notifications.length})` },
              { id: 'UNREAD', label: `Unread (${unreadCount})` },
              { id: 'JOBS', label: 'Job Updates' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                className={`notif-filter-tab ${filter === tab.id ? 'active' : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              className="tech-pro-link-btn"
              onClick={onMarkAllRead}
            >
              Mark All Read
            </button>
          )}
        </div>
      </div>

      <div className="dash-panel notif-feed-panel">
        {visibleItems.length === 0 ? (
          <p className="dash-empty-text">
            {filter === 'UNREAD'
              ? 'All caught up! No unread notifications right now.'
              : 'No notifications yet.'}
          </p>
        ) : (
          <div className="notif-list">
            {visibleItems.map((item) => {
              const isUnread = !readSet.has(item.id)
              return (
                <div
                  key={item.id}
                  className={`notif-card ${item.kind} ${isUnread ? 'unread' : ''}`}
                  onClick={() => isUnread && onMarkRead && onMarkRead(item.id)}
                >
                  <div className={`notif-icon-circle ${item.kind}`}>
                    <NotifTypeIcon kind={item.kind} />
                  </div>

                  <div className="notif-card-body">
                    <div className="notif-card-top">
                      <div className="notif-card-title-wrap">
                        <h4>{item.title}</h4>
                        <span className={`notif-badge ${item.kind}`}>{item.badge}</span>
                        {isUnread && <span className="notif-unread-dot" title="Unread" />}
                      </div>
                      <span className="notif-time">{formatNotifTime(item.timestamp)}</span>
                    </div>

                    <p className="notif-card-msg">{item.message}</p>

                    <div className="notif-card-actions">
                      {item.actionType === 'TECH_REQUEST' && item.job && (
                        <>
                          <button
                            type="button"
                            className="tech-mini-accept-btn"
                            disabled={isAtOngoingLimit}
                            onClick={(e) => {
                              e.stopPropagation()
                              if (onMarkRead) onMarkRead(item.id)
                              onAcceptJob(item.job.id)
                            }}
                          >
                            {isAtOngoingLimit ? 'Limit 3/3' : 'Accept Job'}
                          </button>
                          <button
                            type="button"
                            className="tech-ring-decline-btn"
                            onClick={(e) => {
                              e.stopPropagation()
                              if (onMarkRead) onMarkRead(item.id)
                              onDeclineJob(item.job.id)
                            }}
                          >
                            Decline
                          </button>
                        </>
                      )}

                      {item.actionLabel && (
                        <button
                          type="button"
                          className="notif-link-btn"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleAction(item)
                          }}
                        >
                          {item.actionLabel}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default NotificationsPanel
