function toEpochMs(iso) {
  if (!iso) return 0
  const ms = new Date(iso).getTime()
  return Number.isNaN(ms) ? 0 : ms
}

export function formatNotifTime(iso) {
  if (!iso) return 'Just now'
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Colombo',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(iso))
  } catch {
    return 'Recently'
  }
}

export function buildRoleNotifications({
  user,
  isVerifiedTech,
  loginTimeIso,
  myApplication,
  availableJobs = [],
  acceptedJobs = [],
  myRequests = [],
  myDisputes = [],
  broadcastNotifs = [],
}) {
  const items = []

  if (isVerifiedTech) {
    // 1. Incoming customer requests (urgent alerts)
    availableJobs.forEach((job) => {
      const isDirect = job.targetTechnicianId === user.id
      items.push({
        id: `tech-req-${job.id}`,
        kind: isDirect ? 'urgent' : 'info',
        category: 'REQUEST',
        badge: isDirect ? 'Direct Pick' : 'Open Request',
        title: `${isDirect ? 'Incoming Request' : 'Nearby Open Request'}: ${job.category} • ${job.customerName || 'Customer'}`,
        message: `Location: ${job.town ? `${job.town}, ` : ''}${job.district}${
          job.customerPhone ? ` • Phone: ${job.customerPhone}` : ''
        }`,
        timestamp: job.createdAt || loginTimeIso,
        job,
        actionType: 'TECH_REQUEST',
      })
    })

    // 2. Accepted / Ongoing and Completed jobs
    acceptedJobs.forEach((job) => {
      if (job.status === 'ACCEPTED') {
        items.push({
          id: `tech-acc-${job.id}`,
          kind: 'blue',
          category: 'JOB',
          badge: 'Ongoing Work',
          title: `Job Accepted: ${job.title}`,
          message: `Customer ${job.customerName} (${job.town ? `${job.town}, ` : ''}${
            job.district
          }). Contact customer & upload proof photo when done.`,
          timestamp: job.acceptedAt || job.createdAt,
          job,
          actionType: 'GOTO_ACTIVITY',
          actionLabel: 'View Ongoing Work →',
        })
      } else if (job.status === 'COMPLETED') {
        items.push({
          id: `tech-done-${job.id}`,
          kind: 'success',
          category: 'JOB',
          badge: 'Completed',
          title: `Work Completed: ${job.title}`,
          message: `Proof photo uploaded for ${job.customerName}. Your ongoing slot is now free for the next customer.`,
          timestamp: job.completedAt || job.acceptedAt || job.createdAt,
          job,
          actionType: 'GOTO_ACTIVITY',
          actionLabel: 'View History →',
        })
      }
    })

    // 3. Verified partner status notification
    if (myApplication?.status === 'APPROVED') {
      items.push({
        id: `tech-verified-${myApplication.id}`,
        kind: 'success',
        category: 'SYSTEM',
        badge: 'Verified Pro',
        title: `Verified Technician Account Active`,
        message: `${myApplication.businessName} is live in ${
          myApplication.serviceCategories?.join(', ') || 'FixLanka'
        } across ${myApplication.district}.`,
        timestamp: myApplication.submittedAt || loginTimeIso,
        actionType: 'GOTO_HOME',
        actionLabel: 'View Coverage Map →',
      })
    }

    // 4. Technician session login notification
    items.push({
      id: `session-login-${user.id}-${loginTimeIso}`,
      kind: 'system',
      category: 'SYSTEM',
      badge: 'Signed In',
      title: `Logged in as Verified Technician`,
      message: `Welcome back, ${user.fullName} (${user.email}). Live GPS & job alerts are active.`,
      timestamp: loginTimeIso,
    })
  } else {
    // Customer notifications
    myRequests.forEach((req) => {
      if (req.status === 'ACCEPTED') {
        items.push({
          id: `cust-acc-${req.id}`,
          kind: 'success',
          category: 'JOB',
          badge: 'Accepted',
          title: `${req.technicianName || 'A technician'} Accepted Your ${req.category} Request!`,
          message: `Location: ${req.town ? `${req.town}, ` : ''}${req.district}${
            req.technicianPhone ? ` • Phone: ${req.technicianPhone}` : ''
          }. Call or WhatsApp directly in Activity.`,
          timestamp: req.acceptedAt || req.createdAt,
          req,
          actionType: 'GOTO_ACTIVITY',
          actionLabel: 'Call / View in Activity →',
        })
      } else if (req.status === 'COMPLETED') {
        items.push({
          id: `cust-done-${req.id}`,
          kind: 'success',
          category: 'JOB',
          badge: 'Done ✓',
          title: `Work Completed: ${req.title}`,
          message: `${req.technicianName || 'Technician'} marked your ${req.category} job complete with a proof photo.`,
          timestamp: req.completedAt || req.acceptedAt || req.createdAt,
          req,
          actionType: 'GOTO_ACTIVITY',
          actionLabel: 'View Proof Photo →',
        })
      } else if (req.status === 'DECLINED') {
        items.push({
          id: `cust-dec-${req.id}`,
          kind: 'warning',
          category: 'JOB',
          badge: 'Declined',
          title: `Request Declined by ${req.targetTechnicianName || 'Technician'}`,
          message: `Your ${req.category} request was declined. Pick another verified technician nearby.`,
          timestamp: req.createdAt,
          req,
          actionType: 'FIND_AGAIN',
          actionLabel: 'Search Again →',
        })
      } else {
        items.push({
          id: `cust-open-${req.id}`,
          kind: 'blue',
          category: 'REQUEST',
          badge: 'Ringing',
          title: `Request Sent: ${req.category}`,
          message: req.targetTechnicianName
            ? `Waiting for ${req.targetTechnicianName} to accept your request in ${req.district}.`
            : `Open request posted in ${req.district}.`,
          timestamp: req.createdAt,
          req,
          actionType: 'GOTO_ACTIVITY',
          actionLabel: 'Track Status →',
        })
      }
    })

    // Customer login notification
    items.push({
      id: `session-login-${user.id}-${loginTimeIso}`,
      kind: 'system',
      category: 'SYSTEM',
      badge: 'Signed In',
      title: `Welcome back, ${user.fullName}!`,
      message: `Signed in to FixLanka (${user.email}). Select any service category from Home to book a verified technician.`,
      timestamp: loginTimeIso,
    })
  }

  // Complaints & Disputes notifications (for both Customers & Technicians)
  myDisputes.forEach((dsp) => {
    items.push({
      id: `dispute-open-${dsp.id}`,
      kind: dsp.severity === 'High' ? 'urgent' : 'warning',
      category: 'SYSTEM',
      badge: `Complaint • ${dsp.severity}`,
      title: `Complaint Submitted: ${dsp.code}`,
      message: `${dsp.customerName} vs ${dsp.technicianName} — ${dsp.issueSummary}`,
      timestamp: dsp.createdAt || loginTimeIso,
      actionType: 'GOTO_ACCOUNT',
      actionLabel: 'View in Account →',
    })

    if (dsp.status === 'Under Review') {
      items.push({
        id: `dispute-review-${dsp.id}`,
        kind: 'blue',
        category: 'SYSTEM',
        badge: 'Under Review',
        title: `Complaint Under Review: ${dsp.code}`,
        message: `FixLanka Admin is reviewing your complaint (${dsp.customerName} vs ${dsp.technicianName}).`,
        timestamp: dsp.updatedAt || dsp.createdAt || loginTimeIso,
        actionType: 'GOTO_ACCOUNT',
        actionLabel: 'View in Account →',
      })
    } else if (dsp.status === 'Resolved') {
      items.push({
        id: `dispute-resolved-${dsp.id}`,
        kind: 'success',
        category: 'SYSTEM',
        badge: 'Solved ✓',
        title: `Complaint Resolved: ${dsp.code}`,
        message: `FixLanka Admin has solved your complaint (${dsp.customerName} vs ${dsp.technicianName}).`,
        timestamp: dsp.resolvedAt || dsp.updatedAt || dsp.createdAt || loginTimeIso,
        actionType: 'GOTO_ACCOUNT',
        actionLabel: 'View Details →',
      })
    }
  })

  // Admin Platform Broadcast announcements targeting this user's audience
  broadcastNotifs.forEach((b) => {
    items.push({
      id: `broadcast-${b.id}`,
      kind: 'blue',
      category: 'SYSTEM',
      badge: b.audience === 'All Users' ? 'Announcement' : b.audience,
      title: b.title,
      message: b.message,
      timestamp: b.createdAt || loginTimeIso,
    })
  })

  return items.sort((a, b) => toEpochMs(b.timestamp) - toEpochMs(a.timestamp))
}
