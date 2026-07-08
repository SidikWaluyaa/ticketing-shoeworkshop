# Request Portal — Design & Flow Documentation
**WebDev & Data Team Ticketing System**
Version 1.1 | May 2026 | Head: Data Analyst

---

## Table of Contents

1. [Overview](#1-overview)
2. [Design System](#2-design-system)
   - [Color Palette](#21-color-palette)
   - [Typography](#22-typography)
   - [Spacing & Grid](#23-spacing--grid)
   - [Border Radius](#24-border-radius)
   - [Shadows & Elevation](#25-shadows--elevation)
   - [Animation Specs](#26-animation-specs)
3. [Component Library](#3-component-library)
   - [Buttons](#31-buttons)
   - [Status Badges](#32-status-badges)
   - [Priority Badges](#33-priority-badges)
   - [Category Tags](#34-category-tags)
   - [Input Fields](#35-input-fields)
   - [Toast Notifications](#36-toast-notifications)
   - [Avatar](#37-avatar)
4. [Global Layout](#4-global-layout)
5. [Screen Flows](#5-screen-flows)
   - [01 · Login Page](#screen-01--login-page)
   - [02 · Dashboard Requester](#screen-02--dashboard-requester)
   - [03 · Submit New Ticket](#screen-03--submit-new-ticket)
   - [04 · Ticket Detail](#screen-04--ticket-detail)
   - [05 · Head Dashboard (Triage)](#screen-05--head-dashboard-triage)
   - [06 · Analytics & Reporting](#screen-06--analytics--reporting)
   - [07 · Notification System](#screen-07--notification-system)
6. [Full User Flows](#6-full-user-flows)
   - [Requester Flow](#61-requester-flow)
   - [Head / Admin Flow](#62-head--admin-flow)
   - [Assignee Flow](#63-assignee-flow)
7. [Routing Logic](#7-routing-logic)
8. [SLA & Status Rules](#8-sla--status-rules)
9. [Figma Structure Guide](#9-figma-structure-guide)

---

## 1. Overview

Request Portal adalah sistem ticketing internal untuk satu tim gabungan yang terdiri dari **Tim WebDev/Software Dev** dan **Tim Data**. Semua request dari divisi lain di perusahaan masuk melalui satu pintu di sini, lalu dirouting secara otomatis ke sub-tim yang tepat.

### Team Structure

```
Head (Data Analyst)
├── Tim WebDev / Software Dev
│   ├── Frontend Developer
│   ├── Backend Developer
│   └── Full-stack / DevOps
└── Tim Data
    ├── Data Analyst
    ├── Data Engineer
    └── BI / Dashboard Specialist
```

### User Roles

| Role | Akses | Keterangan |
|------|-------|------------|
| **Requester** | Submit, track, comment ticket milik sendiri | Semua divisi di luar tim |
| **Assignee (WebDev)** | Lihat & kerjakan ticket yang di-assign | Member Tim WebDev |
| **Assignee (Data)** | Lihat & kerjakan ticket yang di-assign | Member Tim Data |
| **Head / Admin** | Full access, triage, assign, analytics | Data Analyst yang merangkap Head |

---

## 2. Design System

### 2.1 Color Palette

Semua warna dikunci dari identitas brand. Tidak ada warna lain yang digunakan di luar daftar ini.

#### Primary Colors

| Token | Hex | Penggunaan |
|-------|-----|------------|
| `--green-primary` | `#22AF85` | Active state, icon, link, status "In Progress", border focus |
| `--green-dark` | `#1A8F6D` | Hover state semua elemen hijau, pressed button |
| `--green-light` | `#E8F8F2` | Surface fill, chip background, selected card bg, unread notif bg |
| `--yellow-accent` | `#FFC232` | **CTA button utama**, highlight, unread badge, new indicator |
| `--yellow-light` | `#FFF7E0` | Warning surface, amber chip bg, internal note bg |

#### Neutral Colors

| Token | Hex | Penggunaan |
|-------|-----|------------|
| `--bg-white` | `#FFFFFF` | Page bg, card bg, modal bg, input bg |
| `--bg-surface` | `#F7F8FA` | Sidebar bg, table alternate row, secondary surface |
| `--text-primary` | `#1A1D1B` | Heading, body text, strong label |
| `--text-muted` | `#6B7280` | Caption, placeholder, secondary text, inactive nav |
| `--border` | `#E5E7EB` | Card border, divider, input border default |

#### Semantic Colors (status only)

| Token | Hex | Penggunaan |
|-------|-----|------------|
| `--error` | `#EF4444` | Error state, P1 Critical badge, overdue indicator |
| `--error-light` | `#FEF2F2` | Error surface, danger button bg |
| `--warning` | `#F59E0B` | Warning indicator |
| `--info` | `#3B82F6` | Info toast, WebDev category tag |

> **Aturan warna:** Jangan pakai warna di luar daftar ini. Tidak ada gradien, tidak ada shadow berwarna, tidak ada opacity overlay berwarna-warni.

---

### 2.2 Typography

**Primary Font:** Plus Jakarta Sans
**Mono Font:** JetBrains Mono

| Style | Size | Weight | Color | Digunakan untuk |
|-------|------|--------|-------|-----------------|
| Heading 1 | 28px | 600 | `#1A1D1B` | Page title, modal heading |
| Heading 2 | 22px | 600 | `#1A1D1B` | Section heading, card title |
| Heading 3 | 16px | 600 | `#1A1D1B` | Subsection, table section label |
| Body | 14px | 400 | `#1A1D1B` | Semua body text, line-height 1.6 |
| Caption | 12px | 500 | `#6B7280` | Label, timestamp, helper text |
| Micro | 11px | 500 | `#6B7280` | Badge label, uppercase category |
| Mono | 13px | 400 | `#22AF85` | Ticket ID, code snippet |

**Contoh ticket ID:** `#DA-042` — tampil dalam JetBrains Mono 13px warna `#22AF85`

---

### 2.3 Spacing & Grid

Base unit: **4px**

```
4px   — gap antar inline elements
8px   — padding kecil dalam komponen (chip, badge)
12px  — padding card compact, gap list item
16px  — padding card standard, gap section item
20px  — padding card besar, gap form field
24px  — section gap kecil
32px  — section gap medium
40px  — section gap besar
48px  — page section separation
64px  — major page section break
```

**Grid layout:**
- Page max-width: 1440px
- Sidebar: 220px fixed
- Main content: fluid
- Content max-width (forms): 720px centered
- Kanban column min-width: 260px
- Card gutter: 16px

---

### 2.4 Border Radius

| Size | Value | Digunakan untuk |
|------|-------|-----------------|
| XSmall | 4px | Tiny indicator dot |
| Small | 6px | Badge, priority chip, inline tag |
| Medium | 10px | Button, input field, select, tab pill |
| Large | 14px | Card, dropdown panel, ticket card |
| XLarge | 16px | Modal, sidebar panel, notification panel |
| Full | 9999px | Status pill (rounded ends), avatar |

---

### 2.5 Shadows & Elevation

```
Level 0 (flat):      none
Level 1 (card):      0px 1px 3px rgba(0,0,0,0.06), 0px 1px 2px rgba(0,0,0,0.04)
Level 2 (dropdown):  0px 8px 24px rgba(0,0,0,0.08)
Level 3 (modal):     0px 20px 60px rgba(0,0,0,0.12)
Level 4 (toast):     0px 12px 40px rgba(0,0,0,0.10)

Card hover:          0px 4px 12px rgba(0,0,0,0.08)  [+ translateY -2px]
Kanban drag:         0px 16px 48px rgba(0,0,0,0.14) [+ scale 1.04]
```

---

### 2.6 Animation Specs

Semua animasi harus terasa smooth dan purposeful. Tidak ada animasi dekoratif yang lambat.

#### Timing Reference

| Nama | Duration | Easing | Digunakan untuk |
|------|----------|--------|-----------------|
| Instant | 100ms | ease | Hover color change |
| Fast | 150ms | ease | Button press, row hover |
| Normal | 200ms | ease | Card hover lift, icon transition |
| Medium | 250ms–300ms | ease-out | Modal open, panel open |
| Slow | 350ms | ease-out | Toast slide-in, page transition |
| Spring | 280ms | cubic-bezier(0.4,0,0.2,1) | Sidebar expand, drag-drop |

#### Animasi per Komponen

```
Page transition
  → slide-out (translateX -30px, opacity 0) + slide-in (translateX 30px→0, opacity 0→1)
  → 300ms ease-out

Card hover
  → translateY(-2px) + shadow increase
  → 200ms ease

Button press
  → scale(0.97)
  → 150ms

Modal open
  → scale(0.96→1) + opacity(0→1)
  → 250ms spring

Toast notification
  → translateX(100%→0) + opacity(0→1) from right
  → 350ms ease-out

Toast dismiss
  → translateX(0→100%) + opacity(1→0)
  → 250ms ease-in

Sidebar collapse/expand
  → width transition (220px ↔ 56px)
  → 280ms cubic-bezier(0.4,0,0.2,1)

Status badge change
  → crossfade (opacity 0→1 on new badge)
  → 250ms

Number count-up (stats)
  → count from 0 to target number
  → 800ms ease-out on mount

Chart draw
  → line chart: stroke-dasharray left-to-right
  → bar chart: height/width grows from base
  → donut: rotates from 12 o'clock
  → 800ms ease-out, staggered 100ms per chart

Kanban card drag
  → pick up: scale(1.04) + Level 4 shadow, 200ms
  → drop: spring snap into position + scale back, 280ms

Skeleton loading
  → shimmer left-to-right gradient animation
  → 1.5s infinite loop

Form step transition
  → step forward: slide-out left + slide-in from right, 300ms
  → step back: slide-out right + slide-in from left, 300ms

Stagger fade-in (lists, cards)
  → each child: opacity(0→1) + translateY(8px→0)
  → 30–60ms delay per item, 250ms per item

Floating cards (login bg)
  → translateY ±6px, 3s loop, ease-in-out, staggered start
```

---

## 3. Component Library

### 3.1 Buttons

#### Primary Button (Yellow CTA)
```
Background:    #FFC232
Text:          #1A1D1B, 600 weight, 14px
Border:        none
Border-radius: 10px
Height:        40px
Padding:       0 20px
Icon:          optional left, 16px, gap 8px

States:
  Default:   bg #FFC232
  Hover:     bg #f0b020
  Active:    bg #d9951c + scale(0.97)
  Disabled:  bg #FFF7E0, text #D97706, cursor not-allowed
  Loading:   spinner replaces text, same bg
```

#### Secondary Button (Outlined)
```
Background:    #FFFFFF
Text:          #1A1D1B, 500 weight
Border:        1.5px solid #E5E7EB
Border-radius: 10px
Height:        40px

States:
  Default:   bg white, border #E5E7EB
  Hover:     bg #F7F8FA, border #D1D5DB
  Active:    scale(0.97)
```

#### Ghost Button (Green text)
```
Background:    transparent
Text:          #22AF85, 500 weight
Border:        none
Border-radius: 10px
Height:        40px

States:
  Default:   transparent
  Hover:     bg #E8F8F2
  Active:    bg #d1f0e6
```

#### Danger Button
```
Background:    #FEF2F2
Text:          #DC2626, 500 weight
Border:        1px solid #FECACA
Border-radius: 10px
Height:        40px
```

#### Icon Button
```
Size:          36x36px
Border-radius: 10px
Icon:          centered, 18px
Default:       transparent bg
Hover:         bg #E8F8F2
```

---

### 3.2 Status Badges

Format: pill shape (border-radius 9999px), height 24px, padding 0 10px, 12px 500 weight.
Animated pulsing dot di sebelah kiri label.

| Status | Background | Text | Dot Color | Dot Animation |
|--------|------------|------|-----------|---------------|
| Open | `#E8F8F2` | `#0d6e4f` | `#22AF85` | Static |
| In Review | `#FFF7E0` | `#92400e` | `#FFC232` | Static |
| In Progress | `#E8F8F2` | `#22AF85` | `#22AF85` | Pulse 2s loop |
| Waiting for Info | `#FEF3C7` | `#92400e` | `#F59E0B` | Slow pulse |
| Done | `#F0FDF4` | `#166534` | `#22c55e` | Static |
| Cancelled | `#F9FAFB` | `#6B7280` | `#D1D5DB` | Static |

---

### 3.3 Priority Badges

Format: square pill (border-radius 6px), height 22px, padding 0 8px, font mono 12px 500.

| Priority | Background | Text | Label |
|----------|------------|------|-------|
| P1 · Critical | `#FEF2F2` | `#DC2626` | `P1` |
| P2 · High | `#FFF7E0` | `#D97706` | `P2` |
| P3 · Medium | `#E8F8F2` | `#0d6e4f` | `P3` |
| P4 · Low | `#F9FAFB` | `#6B7280` | `P4` |

---

### 3.4 Category Tags

Format: pill (border-radius 9999px), height 22px, padding 0 10px, 12px 500.

| Kategori | Background | Text | Sub-tim |
|----------|------------|------|---------|
| Website Feature | `#EFF6FF` | `#1D4ED8` | → Tim WebDev |
| Bug Report | `#FEF2F2` | `#DC2626` | → Tim WebDev |
| Dev Task / Integration | `#F5F3FF` | `#6D28D9` | → Tim WebDev |
| Data Request | `#E8F8F2` | `#0d6e4f` | → Tim Data |
| Dashboard & Report | `#E8F8F2` | `#22AF85` | → Tim Data |
| Pipeline / ETL | `#FFF7ED` | `#C2410C` | → Tim Data |
| Consultation | `#F3F4F6` | `#374151` | → Flexible |
| Access & Permission | `#EEF2FF` | `#4338CA` | → Flexible |

---

### 3.5 Input Fields

```
Height:        40px
Border:        1.5px solid #E5E7EB
Border-radius: 10px
Background:    #FFFFFF
Font:          14px, 400, #1A1D1B
Placeholder:   #6B7280

States:
  Default:  border #E5E7EB
  Hover:    border #D1D5DB
  Focus:    border #22AF85 + box-shadow 0 0 0 3px rgba(34,175,133,0.15)
  Error:    border #EF4444 + box-shadow 0 0 0 3px rgba(239,68,68,0.12)
  Disabled: bg #F7F8FA, text #9CA3AF, cursor not-allowed

Icon left:    #6B7280, transitions to #22AF85 on focus (200ms)
Textarea:     same border, min-height 100px, resize: vertical
```

---

### 3.6 Toast Notifications

```
Width:         340px
Border-radius: 14px
Background:    #FFFFFF
Padding:       14px 16px
Left border:   4px solid (border-radius 0 on left side)

Anatomy:
  [colored icon 36x36] [title 14px/600] [X close 24x24]
                        [body 13px/400 muted]
                        [action link optional]
  [auto-dismiss progress bar — 2px, full width, bottom]

Types:
  Success: left border #22AF85, icon ti-circle-check #22AF85
  Info:    left border #3B82F6, icon ti-info-circle #3B82F6
  Warning: left border #FFC232, icon ti-alert-triangle #D97706
  Error:   left border #EF4444, icon ti-circle-x #DC2626

Auto-dismiss: 5 seconds, progress bar animates from 100%→0%
Position: top-right, stacked with 8px gap
```

---

### 3.7 Avatar

```
Default size:  32px
Large size:    40px
Border-radius: 50%
Background:    #E8F8F2
Initials:      #22AF85, 500 weight, 13px (default) / 15px (large)

Status dot (online indicator):
  Size:     8px circle
  Position: bottom-right
  Online:   #22c55e
  Away:     #F59E0B
  Offline:  #D1D5DB
```

---

## 4. Global Layout

```
┌─────────────────────────────────────────────────────────────────┐
│                        TOP NAVBAR (56px)                        │
│  [Logo] [App name]        [Search]   [Bell🔔] [Avatar] [Name]  │
├──────────────┬──────────────────────────────────────────────────┤
│              │                                                  │
│   LEFT       │                                                  │
│   SIDEBAR    │         MAIN CONTENT AREA                        │
│   (220px)    │                                                  │
│              │                                                  │
│  - Home      │                                                  │
│  - Tickets   │                                                  │
│  - New Req   │                                                  │
│  - KB        │                                                  │
│              │                                                  │
│  [Settings]  │                                                  │
└──────────────┴──────────────────────────────────────────────────┘
```

### Sidebar Specs

```
Width:      220px (expanded) / 56px (collapsed)
Background: #F7F8FA
Border:     1px solid #E5E7EB (right side only, border-radius 0)

Nav item:
  Height:        40px
  Border-radius: 10px
  Padding:       0 12px
  Icon:          18px, left side
  Label:         14px 500, gap 10px from icon

  Default:  text #6B7280, icon #6B7280
  Hover:    bg #F0F0F0
  Active:   bg #E8F8F2, text #22AF85, icon #22AF85
            + left accent bar: 3px solid #22AF85 (no border-radius on left)

Bottom: Settings item pinned + collapse toggle button
```

### Navbar Specs

```
Height:     56px
Background: #FFFFFF
Border:     1px solid #E5E7EB (bottom only)
Padding:    0 24px

Left:   Page title 20px 600
Right:  [Search bar] [Notification bell + badge] [Avatar + name + role]
```

---

## 5. Screen Flows

---

### Screen 01 · Login Page

**Layout:** Two-column split (60% left / 40% right)

```
┌──────────────────────────────────────────┬────────────────────────┐
│                                          │                        │
│   LEFT — Hero panel (#22AF85 bg)         │  RIGHT — Login form    │
│                                          │                        │
│   [Logo placeholder]  Request Portal     │  "Welcome back"        │
│                                          │                        │
│   Floating ticket cards:                 │  "Sign in to manage    │
│   #WD-042 (3° rotation)                  │   your requests"       │
│   #DA-118 (−5° rotation)                 │                        │
│   #WD-031 (7° rotation)                  │  [Email input]         │
│                                          │  [Password input]      │
│   Abstract shapes:                       │                        │
│   Rounded rects in #1A8F6D,              │  [Remember me] [Forgot]│
│   #2bc898, #E8F8F2 @ 30% opacity         │                        │
│                                          │  [Sign In — #FFC232]   │
│   Bottom tagline:                        │                        │
│   "One place for every request           │  ─── or continue ───   │
│    to WebDev & Data."                    │                        │
│   (White, 24px, 400 weight)              │  [Sign in with SSO]    │
│                                          │                        │
│                                          │  "Need access?         │
│                                          │   Contact your admin"  │
└──────────────────────────────────────────┴────────────────────────┘
```

**Animations on load:**
1. Left panel: floating ticket cards animate continuously (translateY ±6px, 3s loop, staggered start offsets)
2. Right panel: form elements stagger-fade in from bottom, 40ms delay each element

**Button behavior:**
- Click Sign In → loading spinner (150ms) → success → redirect ke Dashboard (300ms page transition)

---

### Screen 02 · Dashboard Requester

**Full layout:**

```
NAVBAR
├── Greeting: "Good morning, Andi" + date
└── CTA: [New Request — #FFC232 button]

STAT CARDS ROW (4 cards)
┌─────────────┬─────────────┬─────────────┬─────────────┐
│ Total Req   │ In Progress │ Waiting     │ Done/Month  │
│ 24          │ 7           │ 3           │ 14          │
│ +3 this mo  │ (green num) │ (yellow)    │ (green ✓)   │
└─────────────┴─────────────┴─────────────┴─────────────┘

QUICK ACTION ROW (3 shortcuts)
┌─────────────────┬──────────────────┬──────────────────┐
│ Submit Data Req │ Report a Bug     │ Request Web      │
│ (green card)    │ (red card)       │ Feature (blue)   │
└─────────────────┴──────────────────┴──────────────────┘

RECENT TICKETS TABLE
┌────────┬──────────────┬──────────────────────────┬──────────┬──────────┬──────────┬───────────┐
│ ID     │ Category     │ Title                    │ Status   │ Assignee │ Deadline │ Updated   │
├────────┼──────────────┼──────────────────────────┼──────────┼──────────┼──────────┼───────────┤
│ #DA-42 │ Data Request │ Monthly sales data April │ In Prog  │ Budi     │ May 23   │ 2h ago    │
│ #WD-18 │ Bug Report   │ Checkout form error iOS  │ In Rev   │ Rina     │ May 21   │ 5h ago    │
│ #DA-39 │ Dashboard    │ Finance KPI dashboard    │ Done     │ Ayu      │ May 19   │ 1d ago    │
│ #WD-15 │ Web Feature  │ Dark mode toggle         │ Open     │ —        │ May 28   │ 3d ago    │
│ #DA-35 │ Consultation │ Retention metric advice  │ Done     │ Budi     │ May 15   │ 5d ago    │
└────────┴──────────────┴──────────────────────────┴──────────┴──────────┴──────────┴───────────┘
"Show all 24 tickets →"
```

**Interactions:**
- Click stat card → navigates ke My Tickets dengan filter pre-applied sesuai status
- Click quick action card → navigates ke Submit Ticket dengan kategori pre-selected
- Click table row → opens Ticket Detail (slide-in panel atau navigasi halaman)
- Row hover → bg `#F7F8FA`, 150ms transition

**Animations:**
- Stat card numbers: count-up dari 0, 800ms ease-out, staggered 100ms
- Cards: stagger-fade in from bottom, 60ms delay each
- Table rows: fade in sequentially 30ms apart

---

### Screen 03 · Submit New Ticket

**Multi-step form, 3 langkah.**

```
STEP INDICATOR:
○──────────────○──────────────○
1 · Choose type  2 · Fill details  3 · Review & submit
(active = ● filled #22AF85)
```

#### Step 1: Choose Type

```
"What do you need help with?"
"Choose the type that best matches your request"

CATEGORY GRID (2 columns × 4 rows):
┌─────────────────────────────┬─────────────────────────────┐
│ ✨ Website Feature Request  │ 🐛 Bug Report               │
│ [blue icon circle]          │ [red icon circle]            │
│ Request new pages, UI/UX    │ Report errors or broken UX  │
│ changes, or new features    │ on existing website         │
│ → Tim WebDev                │ → Tim WebDev                │
├─────────────────────────────┼─────────────────────────────┤
│ ⚡ Dev Task / Integration   │ 📊 Data Request             │
│ [purple icon circle]        │ [green icon circle]          │
│ API integration, scripts,   │ Raw data, exports, ad hoc   │
│ automation, infrastructure  │ queries, specific datasets  │
│ → Tim WebDev                │ → Tim Data                  │
├─────────────────────────────┼─────────────────────────────┤
│ 📈 Dashboard & Report       │ 🗄️ Pipeline / ETL           │
│ [green icon circle]         │ [orange icon circle]         │
│ New dashboards, metrics,    │ Data pipeline, ETL, schema  │
│ KPI displays, reporting     │ changes, new data sources   │
│ → Tim Data                  │ → Tim Data                  │
├─────────────────────────────┼─────────────────────────────┤
│ 💬 Consultation             │ 🔑 Access & Permission      │
│ [gray icon circle]          │ [indigo icon circle]         │
│ Discuss metrics, tech       │ Metabase access, DB access, │
│ recommendations, advisory   │ tool onboarding             │
│ → Flexible                  │ → Flexible                  │
└─────────────────────────────┴─────────────────────────────┘

SELECTED state:
  Border: 2px solid #22AF85
  Background: #F0FDF9
  Top-right: ✓ checkmark badge in #22AF85

[Continue →] primary yellow button (disabled until selection made)
```

#### Step 2: Fill Details (example: Data Request)

```
Dynamic form fields (gap 20px each):

1. Request title *
   [                                              ]
   placeholder: "e.g. Monthly sales data by region — April 2026"

2. Description *
   [                                              ]
   [  Describe what you need. More context = faster delivery.  ]
   [                                              ]
   min-height 120px

3. Data source needed
   Chip selector (multi-select, green when active):
   [Transactions DB] [CRM] [Google Analytics] [Ads Platform] [Other...]

4. Time period
   [From: MM/DD/YYYY]        [To: MM/DD/YYYY]

5. Output format
   Radio pills: ○ Excel  ○ Google Sheets  ○ CSV  ○ Metabase  ○ Other

6. Priority *
   Segmented: [P1 Critical] [P2 High] [P3 Medium] [P4 Low]
   (colored pill style, click to select)

7. Business impact *
   [                                              ]
   [  Why does this matter? How does it affect    ]
   [  business decisions?                         ]
   min-height 80px

8. Target deadline *
   [MM/DD/YYYY          📅] [ASAP toggle]

9. Attachments
   ┌─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐
   │  ↑  Drop files here or click to upload      │
   │     Max 10MB per file · PDF, Excel, PNG...  │
   └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘

10. CC stakeholders (optional)
    [tag input — type email → enter → becomes avatar chip]

─────────────────────────────────────────────────
[Save as Draft]                 [Continue to Review →]
```

#### Step 3: Review & Submit

```
SUMMARY CARD:
┌──────────────────────────────────────────────────────┐
│ Review your request                                   │
│                                                       │
│ Category          Data Request → Tim Data    [Edit]   │
│ Title             Monthly sales data April   [Edit]   │
│ Priority          P2 · High                          │
│ Deadline          May 23, 2026                       │
│ Output format     Excel                              │
│ Data sources      Transactions DB, CRM               │
│                                                       │
│ Description                                          │
│ "We need regional sales breakdown for April         │
│  2026 to prepare for the board meeting..."          │
│                                                       │
│ Attachment        Q1_context.xlsx (234KB)            │
└──────────────────────────────────────────────────────┘

[Submit Request — #FFC232, full width, 48px height]

"Your request will be routed to Tim Data.
 You'll get a notification as soon as it's assigned."
(12px muted, centered)
```

**Post-submit animation:**
1. Button → loading spinner (300ms)
2. Screen transition → success state
3. Green checkmark + confetti dots burst (subtle, 4–6 dots, 600ms)
4. "Request submitted!" heading + ticket ID chip + "View ticket" link

---

### Screen 04 · Ticket Detail

**Two-column layout:**

```
BREADCRUMB: My Tickets / #DA-042 · Monthly sales data

┌──────────────────────────────────────┬──────────────────────┐
│  LEFT (65%) — Content                │  RIGHT (35%) — Meta  │
│                                      │                      │
│  #DA-042  [mono 13px muted]          │  METADATA CARD       │
│  Monthly sales data — April 2026     │  ─────────────────── │
│  [Data Request] [P2 High] [In Prog]  │  Assignee: Budi (av) │
│  Created 2 days ago                  │            Tim Data  │
│                                      │  ETA: May 23, 2026   │
│  ──── Progress ────                  │  Priority: P2 · High │
│  ●──────────●──────────●─── ─ ─ ─○  │  Category: Data Req  │
│  Open  Assigned  InProgress  Done    │  Sub-team: Tim Data  │
│                                      │  Created by: Andi    │
│  DESCRIPTION                         │  Created: May 18     │
│  ┌──────────────────────────────┐    │  Updated: 2h ago     │
│  │ We need the monthly regional │    │  ─────────────────── │
│  │ sales breakdown for April    │    │  [Add comment]       │
│  │ 2026...                      │    │  [Mark as Done]      │
│  └──────────────────────────────┘    │  [Cancel Request]    │
│                                      │                      │
│  ATTACHMENTS                         │                      │
│  [📎 Q1_context.xlsx  234KB  ↓]     │                      │
│                                      │                      │
│  ─────── Comments (3) | Activity ─── │                      │
│                                      │                      │
│  [Budi — 2h ago]                     │                      │
│  ┌──────────────────────────────┐    │                      │
│  │ Can you clarify the time     │    │                      │
│  │ period? Start from April 1?  │    │                      │
│  └──────────────────────────────┘    │                      │
│  (bg #E8F8F2 — green tint)          │                      │
│                                      │                      │
│  [You — 1h ago]                      │                      │
│  ┌──────────────────────────────┐    │                      │
│  │ Yes, April 1–30 complete.    │    │                      │
│  └──────────────────────────────┘    │                      │
│  (bg #F3F4F6 — gray)                │                      │
│                                      │                      │
│  [Budi — 30min ago]                  │                      │
│  ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐  │                      │
│  │ 🔒 Internal Note              │  │                      │
│  │ Pulling from data warehouse,  │  │                      │
│  │ ETA 2 days.                   │  │                      │
│  └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘  │                      │
│  (dashed border #FFF7E0 — amber)    │                      │
│                                      │                      │
│  [Avatar] [Type a comment...    ]    │                      │
│           [📎 attach] [Send ▶]      │                      │
└──────────────────────────────────────┴──────────────────────┘
```

**Activity Log tab (alternate):**
```
● Status changed to "In Progress" · Budi · 2h ago
● Ticket assigned to Budi · Head · 5h ago
● ETA set to May 23 · Budi · 5h ago
● Ticket created by Andi · 2 days ago
```

**Interactions:**
- Comment submit → new comment slides in from bottom above input (scale + fade, 250ms)
- Status badge change → crossfade old/new badge (250ms)
- ETA overdue → date text turns `#EF4444` + subtle pulse animation (3s loop)
- Internal notes only visible to Tim WebDev/Data/Head — hidden for Requester

---

### Screen 05 · Head Dashboard (Triage)

**Full-width command center layout:**

```
TOP BAR:
"Command Center"  · "WebDev & Data · 14 active tickets"
                                                    [Filter ▾] [Sort ▾] [🔔] [Avatar]
TAB: [All Teams ●] [Tim WebDev] [Tim Data]

SUMMARY CHIPS ROW:
[● 5 unassigned] [● 7 in progress] [● 2 overdue] [✓ 12 done this week]
(compact pill chips, colored)

─────────────────────────────────────────────────────────────────────
│ WORKLOAD (25%)              │ KANBAN BOARD (75%)                   │
│                             │                                       │
│ Team Workload               │ Backlog(5)  InReview(3)  InProg(7)  Done│
│                             │                                       │
│ [Budi — Tim Data]           │ ┌──────────┐ ┌──────────┐ ┌──────────┐
│ ████████░░ 4/5 tickets      │ │ #DA-051  │ │ #WD-018  │ │ #DA-042  │
│                             │ │ Pipeline │ │Bug Report│ │Data Req  │
│ [Rina — Tim WebDev]         │ │ ETL task │ │iOS check │ │Sales Apr │
│ ██████░░░░ 3/5 tickets      │ │ P3 · Rina│ │P2 · Budi │ │P2 · Budi │
│                             │ │ May 30   │ │ May 21 ⚠ │ │ May 23   │
│ [Ayu — Tim Data]            │ └──────────┘ └──────────┘ └──────────┘
│ ██████████ 5/5 ⚠ OVERLOAD  │                                       │
│                             │ ┌──────────┐ ┌──────────┐            │
│ [Dani — Tim WebDev]         │ │ #WD-052  │ │ #DA-048  │            │
│ ██░░░░░░░░ 1/5 tickets      │ │[Unassign]│ │Dashboard │            │
│                             │ │ FeatReq  │ │Finance   │            │
│                             │ │ P2 · — ⚡│ │P3 · Ayu  │            │
│                             │ │ Jun 3    │ │ May 25   │            │
│                             │ └──────────┘ └──────────┘            │
─────────────────────────────────────────────────────────────────────
```

**Kanban card states:**
- Normal: white bg, border `#E5E7EB`, Level 1 shadow
- Hover: border `#22AF85` on left (3px, no border-radius left side), shadow Level 2
- Unassigned: dashed border `#FFC232`, "Assign →" button appears on hover
- Overdue: deadline date turns `#EF4444`, ⚠ icon
- Dragging: scale(1.04), Level 4 shadow, placeholder dashed rect in original position

**Right-click context menu on card:**
```
┌──────────────────────────┐
│ Assign to...           ▸ │
│ Change priority        ▸ │
│ Change status          ▸ │
│ Add comment              │
│ ─────────────────────── │
│ Cancel ticket            │
└──────────────────────────┘
(border-radius 12px, shadow, white bg, item height 36px)
```

**Interactions:**
- Tab switch (All/WebDev/Data) → board crossfades 200ms, metric chips update with count animation
- Drag card to new column → drop snaps with spring animation (280ms), column count badge updates
- New ticket arrives → card slides into Backlog from top, flashes yellow border 2s then normalizes
- Workload bars animate from 0 on mount (600ms ease-out)

---

### Screen 06 · Analytics & Reporting

```
PAGE HEADER:
"Analytics"                    [Last 30 days ▾] [Export PDF] [Export Excel]

METRIC ROW (4 cards):
┌────────────┬────────────┬────────────┬────────────┐
│ 114        │ 3.2 days   │ 87%        │ 4.2 / 5   │
│ Total      │ Avg Resol  │ SLA Rate   │ Satisfaction│
│ +12% ↑     │ −0.4d ↓    │ (ring chart│ ★★★★☆     │
│ tickets    │            │ #22AF85)   │            │
└────────────┴────────────┴────────────┴────────────┘

CHART GRID (2×2):

┌─────────────────────────┬─────────────────────────┐
│ Ticket Volume Over Time │ Request Type Distribution│
│                         │                          │
│   Line chart:           │   Donut chart:           │
│   — WebDev (#1D4ED8)    │   Center: 114 requests   │
│   — Data   (#22AF85)    │   Segments per category  │
│   Area fill @ 10% opacity│  Legend right side       │
│                         │                          │
├─────────────────────────┼─────────────────────────┤
│ Avg Resolution by Type  │ Team Workload History    │
│                         │                          │
│   Horizontal bars       │   Stacked bar per week:  │
│   #22AF85 fill          │   WebDev (#1D4ED8) +     │
│   Bars > SLA → #FFC232  │   Data (#22AF85)         │
│                         │                          │
└─────────────────────────┴─────────────────────────┘

BACKLOG AGING TABLE:
┌────────┬───────────────────────────┬──────────┬──────────┬──────────┬────────┐
│ ID     │ Title                     │ Category │ Assignee │ Days open│ Prior  │
├────────┼───────────────────────────┼──────────┼──────────┼──────────┼────────┤
│ #WD-07 │ Legacy dashboard cleanup  │ Dev Task │ Dani     │ 18 days  │ P4     │ ← #FEF2F2 bg
│ #DA-29 │ Ads attribution analysis  │ Data Req │ Ayu      │ 12 days  │ P3     │ ← #FFF7E0 bg
│ #WD-11 │ Email template redesign   │ Web Feat │ Rina     │ 9 days   │ P3     │ ← #FFF7E0 bg
└────────┴───────────────────────────┴──────────┴──────────┴──────────┴────────┘
Row color rules:
  > 14 days: bg #FEF2F2 (red tint) + ⚠ icon
  7–14 days: bg #FFF7E0 (amber tint) + 🕐 icon
```

**Chart animations on mount:**
- Line chart: draws left-to-right (stroke-dasharray), 800ms
- Donut: rotates clockwise from 12 o'clock, 800ms
- Horizontal bars: grow from left, 800ms, staggered 50ms per bar
- Stacked bars: grow from bottom, 800ms per group
- Metric numbers: count-up 800ms ease-out

---

### Screen 07 · Notification System

#### Notification Panel

```
[Bell icon 🔔 + badge 3 in #FFC232] ← in navbar

PANEL (opens below bell, 380px wide):
┌──────────────────────────────────────────┐
│ Notifications          [Mark all read]   │
│                                          │
│ [All] [Unread (3)] [Mentions]           │
├──────────────────────────────────────────┤
│ ● [🟢 36px] Ticket #DA-042 assigned to  │ ← bg #F0FDF9
│             Budi · Tim Data             │
│             10 min ago                  │
├──────────────────────────────────────────┤
│ ● [🟡 36px] Deadline tomorrow: #WD-018  │ ← bg #F0FDF9
│             Bug Report · Due May 21     │
│             1h ago                      │
├──────────────────────────────────────────┤
│ ● [🔵 36px] Budi commented on #DA-042:  │ ← bg #F0FDF9
│             "Can you clarify the time   │
│              period?"                   │
│             2h ago                      │
├──────────────────────────────────────────┤
│   [🟢 36px] #WD-015 status → Done      │ ← bg white (read)
│             Yesterday                   │
├──────────────────────────────────────────┤
│   [🟢 36px] You were assigned #DA-051  │ ← bg white (read)
│             2 days ago                  │
├──────────────────────────────────────────┤
│         View all notifications →        │
└──────────────────────────────────────────┘
```

#### Toast Stack (top-right)

```
[Success toast — green left border]
┌────────────────────────────────────┐
│ ✓  Request submitted!          [×] │
│    #DA-052 is open. We'll respond  │
│    within 1 business day.          │
│ ████████████████████░░░░  (5s bar) │
└────────────────────────────────────┘

[Warning toast — yellow left border]
┌────────────────────────────────────┐
│ ⚠  Deadline approaching        [×] │
│    #WD-018 is due tomorrow, May 21 │
│ ██████████░░░░░░░░░░░░  (5s bar)  │
└────────────────────────────────────┘
```

---

## 6. Full User Flows

### 6.1 Requester Flow

```
[Requester buka app]
        │
        ▼
[LOGIN PAGE]
   Isi email + password → Sign In
        │
        ▼ (300ms page transition)
[DASHBOARD REQUESTER]
   Lihat summary ticket & aktivitas terbaru
        │
        ├─── Click "New Request" / Quick action card
        │           │
        │           ▼
        │   [SUBMIT TICKET — Step 1]
        │   Pilih kategori (8 pilihan)
        │           │
        │           ▼
        │   [SUBMIT TICKET — Step 2]
        │   Isi form kontekstual
        │   (field berbeda per kategori)
        │           │
        │           ├─── "Save as Draft" → kembali nanti
        │           │
        │           ▼
        │   [SUBMIT TICKET — Step 3]
        │   Review summary → Submit
        │           │
        │           ▼
        │   [SUCCESS STATE]
        │   Ticket ID terbentuk → Notifikasi email dikirim
        │           │
        │           ▼
        │   Kembali ke Dashboard
        │
        ├─── Click ticket row di tabel
        │           │
        │           ▼
        │   [TICKET DETAIL]
        │   Baca status + progress bar
        │   Baca komentar dari tim
        │   Balas komentar (klarifikasi)
        │   Lihat ETA
        │           │
        │           ├─── Status = "Done" → Click "Mark as Completed"
        │           │           │
        │           │           ▼
        │           │   [RATING SCREEN]
        │           │   Beri rating 1–5 bintang + komentar
        │           │           │
        │           │           ▼
        │           │   Ticket closed ✓
        │           │
        │           └─── Need change → "Cancel Request" link
        │
        └─── Bell icon → [NOTIFICATION PANEL]
                    Lihat semua notifikasi
                    Click notif → navigasi ke ticket terkait
```

### 6.2 Head / Admin Flow

```
[Head login]
        │
        ▼
[HEAD DASHBOARD — Command Center]
        │
        ├─── Lihat summary chips (unassigned, overdue, dll)
        │
        ├─── Review Kanban Backlog column
        │    Untuk setiap ticket baru:
        │           │
        │           ▼
        │   [Klik ticket card → preview drawer]
        │   Baca judul, kategori, deskripsi, prioritas
        │           │
        │           ▼
        │   [Assign ke anggota tim]
        │   Dropdown assignee (dari workload-aware list)
        │   Set atau ubah prioritas
        │   Ticket pindah kolom → Assignee dapat notifikasi
        │
        ├─── Workload panel
        │    Cek distribusi ticket per anggota
        │    Jika ada yang overload → re-assign dari panel
        │
        ├─── Filter tab: All / WebDev / Data
        │    Fokus ke satu sub-tim
        │
        ├─── Bulk action (checkbox select multiple cards)
        │    Assign all / Change status all / Close all
        │
        └─── Navigasi ke [ANALYTICS]
             Lihat laporan mingguan
             Export PDF / Excel
             Identifikasi bottleneck & tren
```

### 6.3 Assignee Flow

```
[Assignee (Dev / Data) login]
        │
        ▼
[ASSIGNEE DASHBOARD]
   My queue — daftar ticket yang di-assign ke saya
        │
        ├─── Terima notifikasi "Ticket assigned to you"
        │           │
        │           ▼
        │   [TICKET DETAIL]
        │   Baca semua informasi dari requester
        │   Lihat attachment, deskripsi, konteks bisnis
        │           │
        │           ├─── Informasi kurang →
        │           │    "Waiting for Info" button
        │           │    → status berubah, SLA pause
        │           │    → Requester dapat notifikasi
        │           │    → Balas dengan klarifikasi
        │           │    → Status kembali "In Progress"
        │           │
        │           ├─── Mulai kerjakan →
        │           │    Update status ke "In Progress"
        │           │    Set ETA
        │           │    Komentar progress updates
        │           │
        │           └─── Selesai →
        │                Update status ke "Done"
        │                Komentar delivery + link hasil
        │                → Requester dapat notifikasi
        │                → Requester konfirmasi selesai
        │                → Rating muncul
```

---

## 7. Routing Logic

Sistem secara otomatis menentukan sub-tim berdasarkan kategori yang dipilih saat submit:

```
Kategori yang dipilih          → Sub-tim yang menerima
──────────────────────────────────────────────────────
Website Feature Request        → Tim WebDev
Bug Report                     → Tim WebDev
Dev Task / Integration         → Tim WebDev
Data Request                   → Tim Data
Dashboard & Report             → Tim Data
Pipeline / ETL                 → Tim Data
Consultation                   → Head review, assign manual
Access & Permission            → Head review, assign manual
```

**Re-routing rules:**
- Head dapat re-route ticket ke sub-tim lain tanpa requester perlu submit ulang
- Re-route tercatat di Activity Log: "Ticket re-routed to Tim Data by [Head] · timestamp"
- Requester mendapat notifikasi jika ticket di-re-route

---

## 8. SLA & Status Rules

### Status Transition Map

```
        ┌──────────────────────────────────────────────┐
        │                                              │
  NEW   ▼                                              │
[Open] ──▶ [In Review] ──▶ [In Progress] ──▶ [Done]  │
                │                 │                    │
                │                 ▼                    │
                │         [Waiting for Info] ──────────┘
                │                 │ (requester replies)
                │                 ▼
                │          [In Progress] (resumed)
                │
                └──▶ [Cancelled] (any time, by requester or Head)
```

### SLA Rules

| Priority | First Response | Resolution | SLA Pause |
|----------|---------------|------------|-----------|
| P1 · Critical | 1 jam | 1 hari kerja | Tidak (tidak ada pause) |
| P2 · High | 4 jam | 3 hari kerja | Ya, saat "Waiting for Info" |
| P3 · Medium | 1 hari kerja | 7 hari kerja | Ya, saat "Waiting for Info" |
| P4 · Low | 2 hari kerja | 14 hari kerja | Ya, saat "Waiting for Info" |

**SLA Clock behavior:**
- Clock mulai: saat ticket di-submit (status = Open)
- Clock pause: saat status berubah ke "Waiting for Info"
- Clock resume: saat requester membalas komentar → status kembali "In Progress"
- Clock stop: saat status = "Done" atau "Cancelled"

**SLA Alert triggers:**
- 80% dari SLA window terpakai → amber warning di Head Dashboard
- 100% (overdue) → red alert, entry di overdue chip, notifikasi ke Head

---

## 9. Figma Structure Guide

### Recommended Page Structure

```
Figma File: Request Portal
├── 📋 Page: _Design System
│   ├── Colors (swatches)
│   ├── Typography (type scale)
│   ├── Spacing (scale visual)
│   └── Icons (Tabler subset)
│
├── 🧩 Page: Components
│   ├── Buttons (all variants + states)
│   ├── Badges (status, priority, category)
│   ├── Inputs (all variants + states)
│   ├── Cards (ticket card, stat card, quick action)
│   ├── Navigation (sidebar, navbar, tabs)
│   ├── Toasts (all 4 types)
│   ├── Avatar (default, large)
│   └── Empty states
│
├── 🖥️ Page: Screens — Desktop (1440px)
│   ├── 01 · Login
│   ├── 02 · Dashboard — Requester
│   ├── 03a · Submit — Step 1 (Choose type)
│   ├── 03b · Submit — Step 2 (Fill details)
│   ├── 03c · Submit — Step 3 (Review)
│   ├── 03d · Submit — Success state
│   ├── 04 · Ticket Detail
│   ├── 05 · Head Dashboard (Kanban)
│   ├── 06 · Analytics
│   └── 07 · Notification panel (overlay)
│
├── 📱 Page: Screens — Mobile (390px) [Phase 4]
│
└── 🔀 Page: Prototype Flow
    └── Arrows connecting all screens
```

### Component Naming Convention

```
Format: [Category] / [Name] / [Variant] / [State]

Examples:
  Button / Primary / Default
  Button / Primary / Hover
  Button / Primary / Loading
  Badge / Status / In Progress
  Badge / Priority / P1
  Input / Text / Focus / With icon
  Card / Ticket / Default
  Card / Ticket / Hover
  Card / Stat / Default
```

### Prototype Connections

| From | Trigger | To |
|------|---------|-----|
| Login · Sign In button | Click | Dashboard Requester |
| Dashboard · New Request | Click | Submit Step 1 |
| Dashboard · Table row | Click | Ticket Detail |
| Submit Step 1 · Category card | Click | (card selected state) |
| Submit Step 1 · Continue | Click | Submit Step 2 |
| Submit Step 2 · Continue | Click | Submit Step 3 |
| Submit Step 3 · Submit | Click | Submit Success |
| Submit Success · View ticket | Click | Ticket Detail |
| Ticket Detail · Back | Click | Dashboard |
| Navbar · Bell icon | Click | Notification Panel overlay |
| Sidebar · Home | Click | Dashboard Requester |
| Sidebar · Analytics | Click | Analytics |

---

*End of Document*
*Request Portal Design & Flow v1.1 — WebDev & Data Team*