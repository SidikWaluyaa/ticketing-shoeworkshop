// Mock Database Layer — Akun Internal Shoeworkshop

export const USERS = {
  noneng: { id: "noneng", name: "Noneng", role: "Assignee (Data)", dept: "Workshop Hijau", avatar: "NO", status: "online" },
  sidik:  { id: "sidik",  name: "Sidik",  role: "Assignee (WebDev)", dept: "Workshop Abu", avatar: "SI", status: "online" },
  quil:   { id: "quil",   name: "Quil",   role: "Head / Admin", dept: "Customer Care", avatar: "QU", status: "online" },
};

export const INITIAL_TICKETS = [
  {
    id: "DA-042",
    category: "Data Request",
    subteam: "Tim Data",
    title: "Monthly sales data breakdown April 2026",
    description: "We need the monthly regional sales breakdown for April 2026 to prepare for the upcoming board meeting. Specifically, please split by product category and channel.",
    status: "In Progress",
    priority: "P2 · High",
    priorityCode: "P2",
    assignee: "noneng",
    requester: "quil",
    deadline: "2026-05-23",
    businessImpact: "Used for board meeting decisions and sales strategy evaluation.",
    outputFormat: "Excel",
    dataSources: ["Transactions DB", "CRM"],
    created: "2026-05-18T10:00:00+07:00",
    updated: "2026-05-20T09:17:00+07:00",
    attachments: [],
    rating: null,
    ratingComment: "",
    comments: [
      { id: "c1", user: "noneng", time: "2 hours ago", text: "Can you clarify the time period? Start from April 1?", isInternal: false },
      { id: "c2", user: "quil",   time: "1 hour ago",  text: "Yes, April 1–30 complete.", isInternal: false },
      { id: "c3", user: "noneng", time: "30 min ago",  text: "Pulling from data warehouse, ETA 2 days.", isInternal: true }
    ],
    activities: [
      { user: "quil",   text: "Tiket dibuat oleh Quil" },
      { user: "quil",   text: "Tiket ditugaskan kepada Noneng & prioritas diatur ke High" },
      { user: "noneng", text: "Status diubah menjadi Sedang Dikerjakan" }
    ]
  },
  {
    id: "WD-018",
    category: "Bug Report",
    subteam: "Tim WebDev",
    title: "Checkout form crash on iOS devices",
    description: "Users on iOS 17 are reporting instant crashes when clicking the 'Complete Purchase' button on the cart page. It completely blocks conversions.",
    status: "In Review",
    priority: "P1 · Critical",
    priorityCode: "P1",
    assignee: "sidik",
    requester: "quil",
    deadline: "2026-05-21",
    businessImpact: "High loss of revenue on mobile checkout. Currently affects approximately 15% of daily transactions.",
    outputFormat: "Other",
    dataSources: [],
    created: "2026-05-17T08:30:00+07:00",
    updated: "2026-05-20T06:17:00+07:00",
    attachments: [],
    rating: null,
    ratingComment: "",
    comments: [
      { id: "c1", user: "sidik", time: "4 hours ago", text: "Looking into the Sentry crash reports. Appears to be a JavaScript type error on the iOS webview.", isInternal: false }
    ],
    activities: [
      { user: "quil",  text: "Tiket dibuat oleh Quil" },
      { user: "quil",  text: "Tiket ditugaskan kepada Sidik & prioritas diatur ke Critical" },
      { user: "sidik", text: "Status diubah menjadi Dalam Tinjauan" }
    ]
  },
  {
    id: "DA-039",
    category: "Dashboard & Report",
    subteam: "Tim Data",
    title: "Finance KPI executive dashboard",
    description: "Create a Metabase dashboard to track key finance metrics like GMV, Net Revenue, COGS, and CAC in real-time, visible to directors.",
    status: "Done",
    priority: "P3 · Medium",
    priorityCode: "P3",
    assignee: "noneng",
    requester: "quil",
    deadline: "2026-05-19",
    businessImpact: "Enables executive team to monitor margins without manual sheets.",
    outputFormat: "Metabase",
    dataSources: ["Transactions DB", "Google Analytics"],
    created: "2026-05-10T14:00:00+07:00",
    updated: "2026-05-19T17:00:00+07:00",
    attachments: [],
    rating: 5,
    ratingComment: "Super fast delivery! The layout is perfect and matches our requests exactly.",
    comments: [
      { id: "c1", user: "noneng", time: "Yesterday", text: "Dashboard is live in Metabase folder 'Executive KPI'. Check it out!", isInternal: false },
      { id: "c2", user: "quil",   time: "Yesterday", text: "Amazing! Looks clean, GMV matches perfectly.", isInternal: false }
    ],
    activities: [
      { user: "quil",   text: "Tiket dibuat oleh Quil" },
      { user: "quil",   text: "Tiket ditugaskan kepada Noneng" },
      { user: "noneng", text: "Status diubah menjadi Sedang Dikerjakan" },
      { user: "noneng", text: "Status diubah menjadi Selesai" }
    ]
  },
  {
    id: "WD-015",
    category: "Website Feature",
    subteam: "Tim WebDev",
    title: "Implement dark mode toggle on website",
    description: "Add a modern dark mode toggle button in the header nav of the corporate site. Needs smooth fade transitions between states.",
    status: "Open",
    priority: "P4 · Low",
    priorityCode: "P4",
    assignee: null,
    requester: "quil",
    deadline: "2026-05-28",
    businessImpact: "Improves developer branding and user readability during nighttime.",
    outputFormat: "Other",
    dataSources: [],
    created: "2026-05-17T09:00:00+07:00",
    updated: "2026-05-17T09:00:00+07:00",
    attachments: [],
    rating: null,
    ratingComment: "",
    comments: [],
    activities: [
      { user: "quil", text: "Tiket dibuat oleh Quil" }
    ]
  },
  {
    id: "DA-035",
    category: "Consultation / Question",
    subteam: "Tim Data",
    title: "Retention rate metric formula advice",
    description: "Looking to align on our formula for 30-day user retention. How should we handle churn definitions for periodic purchasers?",
    status: "Done",
    priority: "P4 · Low",
    priorityCode: "P4",
    assignee: "noneng",
    requester: "quil",
    deadline: "2026-05-15",
    businessImpact: "Ensures aligned cohort reporting for marketing team.",
    outputFormat: "Google Sheets",
    dataSources: ["CRM"],
    created: "2026-05-08T11:00:00+07:00",
    updated: "2026-05-15T15:00:00+07:00",
    attachments: [],
    rating: 4,
    ratingComment: "Clarified the formula, now marketing reporting is fully consistent.",
    comments: [],
    activities: [
      { user: "quil",   text: "Tiket dibuat oleh Quil" },
      { user: "noneng", text: "Status diubah menjadi Selesai" }
    ]
  },
  {
    id: "WD-051",
    category: "Dev Task / Integration",
    subteam: "Tim WebDev",
    title: "Legacy tracking dashboard script cleanup",
    description: "Clean up unused marketing pixel tracking scripts that are slowing down page speed scores. Currently loading 3 separate GA instances.",
    status: "In Progress",
    priority: "P4 · Low",
    priorityCode: "P4",
    assignee: "sidik",
    requester: "quil",
    deadline: "2026-06-15",
    businessImpact: "Improves overall SEO page speed index by estimated 12 points.",
    outputFormat: "Other",
    dataSources: [],
    created: "2026-05-02T10:00:00+07:00",
    updated: "2026-05-18T10:00:00+07:00",
    attachments: [],
    rating: null,
    ratingComment: "",
    comments: [
      { id: "c1", user: "sidik", time: "2 days ago", text: "Removing pixel code for inactive platforms first. Awaiting marketing confirmations.", isInternal: true }
    ],
    activities: [
      { user: "quil",  text: "Tiket dibuat oleh Quil" },
      { user: "quil",  text: "Tiket ditugaskan kepada Sidik" },
      { user: "sidik", text: "Status diubah menjadi Sedang Dikerjakan" }
    ]
  },
  {
    id: "DA-029",
    category: "Data Request",
    subteam: "Tim Data",
    title: "Ad campaigns attribution analysis Q1",
    description: "Analyze multi-touch attribution models (first vs last click vs linear) for all paid acquisition channels in Q1 2026.",
    status: "In Progress",
    priority: "P3 · Medium",
    priorityCode: "P3",
    assignee: "noneng",
    requester: "quil",
    deadline: "2026-05-25",
    businessImpact: "Guides allocation of marketing budget ($250k) for Q2.",
    outputFormat: "Google Sheets",
    dataSources: ["Transactions DB", "Google Analytics", "Ads Platform"],
    created: "2026-05-08T09:00:00+07:00",
    updated: "2026-05-12T09:00:00+07:00",
    attachments: [],
    rating: null,
    ratingComment: "",
    comments: [],
    activities: [
      { user: "quil",   text: "Tiket dibuat oleh Quil" },
      { user: "quil",   text: "Tiket ditugaskan kepada Noneng" },
      { user: "noneng", text: "Status diubah menjadi Sedang Dikerjakan" }
    ]
  },
  {
    id: "WD-011",
    category: "Website Feature",
    subteam: "Tim WebDev",
    title: "Email newsletter template layout redesign",
    description: "Redesign the default transaction and newsletter email responsive layouts to match the new company brand guide.",
    status: "In Progress",
    priority: "P3 · Medium",
    priorityCode: "P3",
    assignee: "sidik",
    requester: "quil",
    deadline: "2026-05-24",
    businessImpact: "Improves click-through rates (CTR) on promotion campaigns by an estimated 5%.",
    outputFormat: "Other",
    dataSources: [],
    created: "2026-05-11T13:00:00+07:00",
    updated: "2026-05-15T13:00:00+07:00",
    attachments: [],
    rating: null,
    ratingComment: "",
    comments: [],
    activities: [
      { user: "quil",  text: "Tiket dibuat oleh Quil" },
      { user: "quil",  text: "Tiket ditugaskan kepada Sidik" },
      { user: "sidik", text: "Status diubah menjadi Sedang Dikerjakan" }
    ]
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: "n1",
    ticketId: "DA-042",
    user: "quil",
    title: "Tiket #DA-042 ditugaskan ke Noneng · Tim Data",
    desc: "Permintaan data penjualan bulanan telah ditinjau dan ditugaskan kepada Noneng.",
    time: "10 menit lalu",
    isRead: false,
    type: "assign"
  },
  {
    id: "n2",
    ticketId: "WD-018",
    user: "quil",
    title: "Tenggat besok: #WD-018 Bug Report iOS",
    desc: "Tiket #WD-018 checkout form iOS jatuh tempo besok, 21 Mei.",
    time: "1 jam lalu",
    isRead: false,
    type: "warning"
  },
  {
    id: "n3",
    ticketId: "DA-042",
    user: "quil",
    title: "Noneng berkomentar pada #DA-042",
    desc: "\"Can you clarify the time period? Start from April 1?\"",
    time: "2 jam lalu",
    isRead: false,
    type: "comment"
  },
  {
    id: "n4",
    ticketId: "WD-015",
    user: "quil",
    title: "Tiket #WD-015 Dark Mode toggle dibuat",
    desc: "Tiket berhasil dicatat dengan status Terbuka.",
    time: "Kemarin",
    isRead: true,
    type: "create"
  }
];
