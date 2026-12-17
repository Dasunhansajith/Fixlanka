export const ADMIN_NAV_GROUPS = [
  {
    id: 'dashboard',
    label: '01. Dashboard',
    icon: 'dashboard',
  },
  {
    id: 'people',
    label: '02. People Management',
    icon: 'people',
    showPendingBadge: true,
    subLinks: [
      { id: 'sub-applications', label: 'Technician Applications', showPendingBadge: true },
      { id: 'sub-technicians', label: 'Technician Management' },
      { id: 'sub-users', label: 'User Management' },
    ],
  },
  {
    id: 'services',
    label: '03. Service Management',
    icon: 'services',
    subLinks: [
      { id: 'sub-categories', label: 'Categories & Subcategories' },
      { id: 'sub-locations', label: 'Location Management' },
    ],
  },
  {
    id: 'marketplace',
    label: '04. Marketplace Operations',
    icon: 'marketplace',
    subLinks: [
      { id: 'sub-requests', label: 'Service Requests' },
      { id: 'sub-quotes', label: 'Quotes Management' },
      { id: 'sub-bookings', label: 'Booking Management' },
    ],
  },
  {
    id: 'trust',
    label: '05. Trust & Communication',
    icon: 'trust',
    subLinks: [
      { id: 'sub-reviews', label: 'Reviews & Ratings' },
      { id: 'sub-disputes', label: 'Complaints & Disputes' },
      { id: 'sub-notifications', label: 'Notifications' },
    ],
  },
  {
    id: 'reports',
    label: '06. Reports & Analytics',
    icon: 'reports',
  },
  {
    id: 'admin',
    label: '07. Administration & Settings',
    icon: 'settings',
    subLinks: [
      { id: 'sub-roles', label: 'Admin Roles & Permissions' },
      { id: 'sub-logs', label: 'Activity Logs' },
      { id: 'sub-settings', label: 'System Settings' },
    ],
  },
]

export const INITIAL_CATEGORIES = [
  { id: 'cat-1', name: 'Plumbing', active: true, subs: ['Pipe Leak Repair', 'Water Pump Installation', 'Bathroom Fittings'] },
  { id: 'cat-2', name: 'Electrical Services', active: true, subs: ['House Wiring', 'DB Panel Repair', 'Lighting & Fans'] },
  { id: 'cat-3', name: 'AC & Air Conditioning', active: true, subs: ['AC Servicing', 'Gas Refill', 'Split AC Install'] },
  { id: 'cat-4', name: 'Carpentry', active: true, subs: ['Door & Window Repair', 'Custom Cabinets', 'Roof Timber'] },
  { id: 'cat-5', name: 'Painting', active: true, subs: ['Interior Wall Painting', 'Exterior Waterproofing', 'Wood Polish'] },
  { id: 'cat-6', name: 'Masonry & Tiling', active: true, subs: ['Floor Tiling', 'Boundary Walls', 'Plastering'] },
  { id: 'cat-7', name: 'Appliance Repair', active: true, subs: ['Washing Machine', 'Refrigerator', 'Microwave & Oven'] },
  { id: 'cat-8', name: 'Construction & Renovation', active: true, subs: ['Home Extension', 'Roofing', 'Remodeling'] },
  { id: 'cat-9', name: 'Cleaning Services', active: true, subs: ['Deep House Cleaning', 'Sofa & Carpet', 'Post-Renovation'] },
  { id: 'cat-10', name: 'Gardening & Landscaping', active: true, subs: ['Lawn Maintenance', 'Tree Pruning', 'Garden Design'] },
  { id: 'cat-11', name: 'Vehicle Services', active: true, subs: ['Mobile Mechanic', 'Battery Jumpstart', 'Auto Detailing'] },
  { id: 'cat-12', name: 'CCTV & Security Systems', active: true, subs: ['IP Camera Setup', 'DVR Maintenance', 'Smart Locks'] },
]

export const SRI_LANKA_LOCATIONS = [
  { province: 'Western', districts: ['Colombo', 'Gampaha', 'Kalutara'], active: true },
  { province: 'Central', districts: ['Kandy', 'Matale', 'Nuwara Eliya'], active: true },
  { province: 'Southern', districts: ['Galle', 'Matara', 'Hambantota'], active: true },
  { province: 'North Western', districts: ['Kurunegala', 'Puttalam'], active: true },
  { province: 'Sabaragamuwa', districts: ['Ratnapura', 'Kegalle'], active: true },
  { province: 'Uva', districts: ['Badulla', 'Monaragala'], active: true },
  { province: 'North Central', districts: ['Anuradhapura', 'Polonnaruwa'], active: true },
  { province: 'Eastern', districts: ['Trincomalee', 'Batticaloa', 'Ampara'], active: true },
  { province: 'Northern', districts: ['Jaffna', 'Kilinochchi', 'Mannar', 'Mullaitivu', 'Vavuniya'], active: true },
]

export const INITIAL_REQUESTS = [
  { id: 'REQ-1042', customer: 'Navod Thilanka', category: 'Plumbing', district: 'Ratnapura', budget: 'LKR 4,500', status: 'Open', createdAt: 'Today, 10:15 AM' },
  { id: 'REQ-1041', customer: 'Kasun Perera', category: 'Electrical Services', district: 'Colombo', budget: 'LKR 8,200', status: 'Quoted', createdAt: 'Today, 09:40 AM' },
  { id: 'REQ-1040', customer: 'Dilani Jayasinghe', category: 'AC & Air Conditioning', district: 'Gampaha', budget: 'LKR 6,000', status: 'Assigned', createdAt: 'Yesterday' },
  { id: 'REQ-1039', customer: 'Sahan Bandara', category: 'CCTV & Security Systems', district: 'Kandy', budget: 'LKR 24,000', status: 'Completed', createdAt: '2 days ago' },
]

export const INITIAL_QUOTES = [
  { id: 'Q-308', requestId: 'REQ-1041', technician: 'Ruwan Electricals', amount: 'LKR 7,900', eta: 'Same Day', status: 'Pending' },
  { id: 'Q-307', requestId: 'REQ-1042', technician: 'Lanka Flow Plumbers', amount: 'LKR 4,200', eta: '2 Hours', status: 'Accepted' },
  { id: 'Q-306', requestId: 'REQ-1040', technician: 'CoolAir Pro LK', amount: 'LKR 5,800', eta: 'Tomorrow 9 AM', status: 'Accepted' },
]

export const INITIAL_BOOKINGS = [
  { id: 'BK-884', customer: 'Dilani Jayasinghe', technician: 'CoolAir Pro LK', service: 'Split AC Servicing', district: 'Gampaha', scheduled: '2026-12-18 09:00 AM', status: 'Scheduled' },
  { id: 'BK-883', customer: 'Navod Thilanka', technician: 'Lanka Flow Plumbers', service: 'Main Pipe Leak Fix', district: 'Ratnapura', scheduled: '2026-12-17 03:30 PM', status: 'In Progress' },
  { id: 'BK-882', customer: 'Sahan Bandara', technician: 'VisionGuard CCTV', service: '4-Channel DVR Install', district: 'Kandy', scheduled: '2026-12-15 11:00 AM', status: 'Completed' },
]

export const INITIAL_REVIEWS = [
  { id: 'REV-51', customer: 'Sahan Bandara', technician: 'VisionGuard CCTV', rating: 5, comment: 'Clean cabling and clear mobile view setup.', status: 'Published' },
  { id: 'REV-50', customer: 'Nimali Silva', technician: 'Lanka Flow Plumbers', rating: 4, comment: 'Arrived on time and fixed the water pump valve quickly.', status: 'Published' },
  { id: 'REV-49', customer: 'Chathura De Silva', technician: 'QuickFix Appliances', rating: 2, comment: 'Technician arrived 90 minutes late.', status: 'Flagged' },
]

export const INITIAL_DISPUTES = [
  { id: 'DSP-19', bookingId: 'BK-879', customer: 'Chathura De Silva', technician: 'QuickFix Appliances', issue: 'Delayed arrival & call-out fee mismatch', severity: 'Medium', status: 'Open' },
  { id: 'DSP-18', bookingId: 'BK-861', customer: 'Tharindu Gamage', technician: 'Colombo Painters', issue: 'Paint shade mismatch on exterior wall', severity: 'Low', status: 'Resolved' },
]

export const ROLE_MATRIX = [
  { role: 'Super Admin', scope: 'Full platform control, roles, system settings, payouts', access: 'ADMIN' },
  { role: 'Verification Officer', scope: 'Review NIC, certificates, approve/reject technician onboarding', access: 'MOD_VERIFY' },
  { role: 'Operations Moderator', scope: 'Manage service requests, quotes, bookings, disputes', access: 'MOD_OPS' },
  { role: 'Support Agent', scope: 'Customer hotline assistance, notifications, FAQ updates', access: 'SUPPORT' },
]
