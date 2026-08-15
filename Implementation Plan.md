# Task Manager — Implementation Plan

## Context

An 18-person Indian CA/accounting practice (3 partners, 3 managers, 7 employees, 5 interns, plus HR) runs a daily **9:30am IST online leadership meeting** where partners and managers allocate the day's work, spot blockers from yesterday, check who is at capacity or on leave, and review project status.

Today that meeting runs on Odoo Projects — but only a limited number of paid seats exist, so most employees and all interns have no account. Work is allocated verbally, status is invisible between meetings, and nobody can tell who did what. The per-seat cost is the reason for building rather than buying: this tool must support unlimited staff at a flat monthly cost.

**The 9:30 meeting is the product.** Every decision below serves one goal: that meeting runs entirely off one screen, with accurate data on it at 9:29am.

Source requirements: [Requirement.md](Requirement.md)

## Stack

- **Next.js** (App Router) + **TypeScript**
- **PostgreSQL via Supabase**, region **ap-south-1 (Mumbai)** — client financial data stays in India
- **Supabase Auth** — employee ID/email + password; individual accounts for everyone including interns
- **Vercel** for hosting
- **Telegram Bot API** for notifications and capture
- Cost: ~$25–45/month flat, independent of headcount

## Data Model

| Entity | Notes |
|---|---|
| `client` | ~25, entered manually. Odoo remains master for billing. |
| `project` | Belongs to client. Has category, due date, recurring rule, status. |
| `task` | Belongs to project. Sequence number, `is_milestone` flag, assignee, estimated hours (default 2h), priority flag, status, checklist. |
| `user` | Role: partner / manager / employee / intern / hr. Active flag preserves history on deactivation. |
| `category_manager` | Maps each of the 6 categories → primary manager + **backup manager**. |
| `template` | 6–10 workflow templates by category. Carries task list with sequence, estimated hours, standing checklists, due-date suggestion. |
| `calendar_block` | task + user + start + end. **Many blocks per task** — this is how "resume tomorrow" works. |
| `timesheet_day` | user + date + finalised flag. Week locks Saturday; HR can reopen. |
| `attendance` | user + date + type (office / wfh / leave). |
| `comment` | On task. Rolled up chronologically for a project-level view. |
| `telegram_inbox` | Raw captured text + poster name + timestamp + allocated flag. |

**Hierarchy: Client → Project → Task.** No separate Milestone entity — a milestone is a named checkpoint *task* inside a project (`is_milestone`). Categories: Accounting, Audit, Consulting, GST, TDS, ITR.

**Task status:** pending → in progress → done → manager review → complete.
**Task flags:** escalated (L1/L2), rejected, rework, transfer-requested, stale (>24h untouched).
**Project status:** active → awaiting partner sign-off → archived.

## The 9:30 Meeting Screen

One driver, shared screen, **no real-time multi-user sync**. Six panels:

1. **Unallocated pool** — template-generated + ad-hoc tasks awaiting an owner
2. **Telegram inbox** — `#task` captures with poster name, allocated live
3. **Added / changed since last meeting** — work created or transferred outside the meeting
4. **Blockers** — escalations, rejections, transfer requests, and **amber stale flags** for anything untouched 24h+
5. **Capacity today** — hours allocated vs 7h per person, leave-aware (capacity 0 on leave)
6. **Project status** — completion %, current step ("4 of 8"), **red when overdue**

Task creation during the meeting is deliberately minimal: **text + assignee**. Estimated hours pre-fills to 2h; priority is one click. Managers enrich details afterwards.

## Feature Areas

### Allocation & workflow
- Managers and partners may create/assign at any time; anything created outside the meeting is tagged **"added since last meeting"**
- Template tasks sit in the backlog **from day one, flat**, with sequence visible
- Sequence dependencies (MIS after books closed) **warn but never block** — a hard block would stop work during a compliance crunch and get the tool routed around

### Review
- Task complete → **manager review**, routed by category→manager map, falling to the **backup manager** when the primary is on leave
- Manager approves, or **rejects with a comment** → returns to employee as "Rework"
- **Partner review is per-project, not per-task**: when all tasks are complete and reviewed, project → "awaiting partner sign-off" → partner archives

### Escalation
- A flag + comment on the task, not a separate object
- **L1 → manager, L2 → partner, L2 may be raised directly**
- Turns the task red, pins it to the meeting blocker panel, Telegram-notifies the target
- Cleared by the notified manager/partner commenting and unflagging

### Transfer
- Employee **requests** reallocation; **manager approves** — no unilateral transfer
- Approved task lands in the receiver's inbox; **full assignment history retained** for audit trail
- Appears in the meeting's "changed since last meeting" panel

### Employee surfaces
- **Inbox** — priority-ranked, highest-priority first, showing who assigned it, when, and the deadline
- **Calendar** — week/day drag-and-drop across working hours; **this is the timesheet**
- **Kanban** — pending / in progress / done / manager review / complete
- **Mobile: simple task list only**, no calendar

### Timesheet
- Hours come from **calendar blocks**, created when the employee accepts a task and places it
- Employee **reviews and finalises daily** (prompted by the 6pm Telegram nudge); week **auto-locks Saturday**
- **HR can reopen** a locked week — corrections possible, but traceable
- No manager approval of timesheets
- Marked leave → capacity 0 and timesheet entry blocked for that day

### Recurring generation
- Projects generate on the **1st of the month** from templates; weekly templates (e.g. "every Monday: receivables for Client B") generate weekly, pre-assigned to the usual owner but shown in the meeting's generated panel
- **Both old and new stay open** — nothing auto-rolls. An unfinished July project turns red and sorts to the top, because "July was late" is management information worth seeing
- **Due dates**: the template suggests a default date; a person confirms or overrides it each cycle
- **"No workflow configured" warning list** for clients with no template — prevents a client silently generating zero work

### Telegram
- **One dedicated internal company group** — never client-facing groups
- **`#task` capture**: message text stored as-is plus poster name → Telegram inbox → allocated at 9:30. No fuzzy client matching, no auto-parsing. Bot replies in-thread to confirm
- **6pm nudge** with open tasks and inline done/not-done buttons
- **Status query bot** for partners
- Notifications: escalations, rejections, review requests, transfer requests
- **In-app bell as fallback**; email for password resets only; **"Telegram not linked" warning** on HR's dashboard

### HR module
- Leave allocation, **WFH vs office marking** (record only — no effect on capacity)
- Project creation
- Intern/employee onboarding (one-minute flow) and deactivation preserving history
- **Follow-up lists**: who hasn't updated tasks in 24h+, who hasn't finalised timesheets, who hasn't linked Telegram
- Reopen locked timesheet weeks

### Reporting & admin views
- **Auto-generated Saturday**, plus an on-demand view for partners/managers/HR
- One screen with filters — date range, client, project, person, category — covering all five reporting dimensions
- Shows **where time is being spent**; downloadable as **Excel and PDF**
- **Client dashboard**: select a client, see every project with status, assigned people, progress bar, deadline flag
- **Project comment view**: all task comments rolled up chronologically, plus project-level commenting

## Build Sequence

| Phase | Scope |
|---|---|
| 1 | Auth, roles, users, category→manager mapping |
| 2 | Clients, projects, tasks, categories, comments |
| 3 | Templates + recurring generation + no-template warnings |
| 4 | **The 9:30 meeting screen** and allocation |
| 5 | Employee surfaces: inbox, kanban, calendar/timesheet |
| 6 | Review, reject, escalate, transfer |
| 7 | HR module: leave, WFH, follow-up lists |
| 8 | Telegram: capture, nudge, notifications, status bot |
| 9 | Reporting, client dashboard, exports |
| 10 | Data setup (25 clients, 6–10 templates, 18 accounts) + go-live |

**Demo to partners after Phase 5** — that's the first point where the full loop (allocate → accept → schedule → complete) works end to end.

**Go live on the 1st of a month, clean**, with no in-flight work migrated. Big-bang: all 18 users at once.

## Verification

**The Glade end-to-end walk** is the acceptance test. With seed data for Glade Sports Hub:

1. Generate "Glade [Month] MIS" from a template on the 1st; confirm tasks appear flat in the unallocated pool with sequence numbers and an inherited due date
2. Allocate from the meeting screen; confirm capacity bars move and the assignee's inbox updates
3. Accept a task, place a calendar block, split it across two days; confirm the task resumes and hours accumulate
4. Complete it; confirm it routes to the correct **category** manager, and to the **backup** when the primary is marked on leave
5. Reject with a comment; confirm it returns as Rework and Telegram fires
6. Raise an L2 escalation; confirm it turns red and pins to the blocker panel
7. Request a transfer; confirm the manager must approve and history is retained
8. Finalise a day, lock the week Saturday, then reopen it as HR
9. Roll the month over with July incomplete; confirm **both** projects stay open and July shows red
10. Post `#task` in the test Telegram group; confirm capture with poster name and the bot's reply
11. Complete all tasks; confirm partner sign-off and archival
12. Run the report filtered by client, project, person, and category; export Excel and PDF

Also verify: an employee cannot see another employee's tasks; an intern's history survives deactivation; a client with no template appears in the warning list.

## Assumed — correct these at review

- **Task checklists live on both** the template (standing steps, so a first-time intern sees what a senior does) **and** the individual task (one-off manager guidance)
- **Weekly recurring client work** is a weekly template, pre-assigned to the usual owner, surfaced in the meeting rather than discussed in it
- **In-app notification bell** as fallback, **email only for password resets**
- Template **suggests** a default due date each cycle, which a person confirms or overrides

## Risks

- **Big-bang rollout, no pilot.** Every client, template, and account must be right on day one, with no fallback if the meeting stalls in week one.
- **Adoption rests on HR follow-up.** If people don't update by end of day, the 9:30 screen shows fiction and partners revert to asking verbally. The amber staleness flags exist specifically to make this visible in the room.
- **The calendar is the largest single build item** and it was chosen deliberately over cheaper manual hours entry.
- **Manual due dates** each cycle are a recurring chore and a place to forget; the suggested-default mitigates but does not remove this.
- **Odoo runs in parallel** until the decommission decision, meaning dual entry for a period.
- **Completion % ignores task size** — a project at 7/8 tasks may have its largest task outstanding. The deadline-risk colouring is the counterweight.
- **Scale of effort**: this is a substantial build for one person working with Claude. Phases 1–5 are the critical path to a partner demo; everything after is valuable but deferrable if time pressure appears.
