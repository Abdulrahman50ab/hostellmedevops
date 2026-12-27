# HostellMe project plan

Status: the product is the Next.js application with PostgreSQL. Docker Compose and Kubernetes deploy the student, owner, staff, worker, and database workloads.

Project folder: `E:\hostellmedevops`

Product name: HostellMe

## 1. Purpose

Build HostellMe as a DevOps project in three phases, using GitHub, Docker, and Kubernetes. The same work will also be considered as an assignment.

This plan records the full product. The course build will not implement every feature at once. Each later task decides what gets built in that phase.

## 2. What this course build does first

1. Keep the source, plan, and later code in one GitHub repository, and push as work is completed.
2. Package the runnable services with Docker.
3. Deploy those services with Kubernetes.

The product rules below stay in the plan so later tasks do not lose the original requirements.

## 3. Product summary

HostellMe is a verified student accommodation marketplace for out-station university students in Lahore.

Students face fake or outdated listings, agent commissions, hidden utility and meal charges, unsafe hostels, no campus-based search, and no verified female-only options.

Core rules:

- No hostel appears publicly until it passes a physical, on-site verification.
- Students use the platform free.
- Hostel owners pay a subscription.
- There are no booking commissions.

Initial area: Raiwind Road, Johar Town, and Canal Road, around Riphah, COMSATS, UMT, and the University of Lahore.

## 4. Roles

Each role sees only what it is permitted to see.

| Role | Interface | Login |
| --- | --- | --- |
| Student | Mobile app | Phone OTP |
| Hostel owner | Web portal with mobile access | Email and password, plus CNIC verification |
| Field auditor | Mobile inspection tool on secured staff devices | Staff access |
| Super admin | Web console | Multi-factor login |
| Campus liaison | Admin sub-panel | Admin access, limited to housing demand and safety reports |

## 5. Design

- Mobile-first layout.
- Main actions within thumb reach.
- 8pt spacing.
- Background: warm off-white.
- Text: dark slate.
- Verified: emerald.
- Alerts: red.
- Accessible color contrast: WCAG AA.

Accent color decision:

- Existing screens use coral orange `#f2765a`.
- The written brief mentioned a deep teal accent.
- This plan uses the existing screen look: coral orange `#f2765a`.

## 6. Tech stack

The product is built in Next.js.

- Application: Next.js, including the pages, role screens, and server routes from this plan.
- Database: PostgreSQL, as already used by the Compose demo.
- Delivery: GitHub, Docker, and Kubernetes.

The earlier FYP notes mentioned Flutter, React Native, React, and Node.js. Those are not the stack for this build. Assignment 2 used a temporary Nginx, Node.js, and PostgreSQL Compose demo so the Docker and GitHub Actions task could run. Later product work replaces that demo with the Next.js application.

The Next.js app must still run through GitHub, Docker, and Kubernetes.

## 7. Course phases

Implementation waits for the task that belongs to each phase.

### Phase 1: GitHub

- Keep this repository as the source of truth.
- Add the first runnable slice only after the Phase 1 task is given.
- Commit and push completed work.
- Assignment 1 will be written after that task is done.

### Phase 2: Docker

- Containerize the services that exist at that point.
- Run them together locally.
- Keep configuration outside the image where it is a secret or an environment value.

### Phase 3: Kubernetes

- Deploy the containerized services.
- Use separate workloads for the app parts that need to scale or restart independently.
- Show that the deployed app is reachable.

## 8. Product build phases

These are the product phases. They are not all in the first course delivery.

1. Foundation: accounts, roles, and the listing record.
2. Student discovery: search, filters, hostel page, and itemized pricing.
3. Owner onboarding: CNIC, documents, property, rooms, beds, and pricing.
4. Verification: document screening, auditor assignment, 32-point audit, GPS photos, score, badge, and publish or reject.
5. Booking and communication: inquiry statuses, chat, WhatsApp link, and notifications.
6. Trust: verified-stay reviews, reports, moderation, and delisting.
7. Subscription: Basic, Premium, trial, JazzCash or EasyPaisa, receipts, reminder, and auto-downgrade.
8. Operations: admin console, campus liaison panel, dues, and analytics.

## 9. Data model

Proposed records. Names can be adjusted to fit the Next.js application.

### Accounts and access

- `users`: id, role, name, phone, email, password hash, status, created at.
- `otp_challenges`: id, phone, code hash, expires at, attempt count, consumed at.
- `sessions`: id, user id, refresh token hash, device label, expires at, revoked at.
- `mfa_factors`: id, user id, method, secret reference, verified at.
- `role_permissions`: role, permission key.

### Owner identity

- `owner_profiles`: user id, cnic number masked, cnic status, verification status.
- `owner_documents`: id, owner id, type (`cnic_front`, `cnic_back`, `ownership_deed`, `lease`, `utility_bill`), file reference, extracted text, screening status, uploaded at.
- Document files stay private. Public APIs return only masked identity data.

### Places

- `universities`: id, name, campus name, latitude, longitude, boundary.
- `areas`: id, city, name. Initial city is Lahore. Initial areas are Raiwind Road, Johar Town, and Canal Road.

### Listings

- `properties`: id, owner id, category (`hostel`, `room`, `flat`), title, description, gender policy, area id, address, latitude, longitude, verification status, published at, featured until.
- `property_universities`: property id, university id, walking minutes, driving minutes, walking meters, driving meters.
- `amenities`: id, name. The catalog has 24 standard amenities.
- `property_amenities`: property id, amenity id.
- `property_photos`: id, property id, file reference, source (`owner`, `audit`), sort order, verified.
- `virtual_tours`: id, property id, media reference.
- `rooms`: id, property id, room type (`single`, `double`, `dorm`), capacity, available beds.
- `beds`: id, room id, label, status (`available`, `held`, `occupied`).

Availability rule: occupied and held beds cannot exceed room capacity.

### Pricing

- `property_pricing`: property id, monthly rent, electricity mode (`per_unit`, `flat`), electricity amount, meal charge, refundable deposit, currency `PKR`.
- The advertised monthly price must match the charge used in the fee calculator.
- Fee calculator result: rent + electricity + meals. Deposit is shown separately because it is refundable.

### Discovery and student activity

- `saved_listings`: student id, property id, saved at.
- `comparisons`: id, student id.
- `comparison_items`: comparison id, property id.
- `listing_views`: id, property id, student id if signed in, viewed at.

### Booking and chat

- `inquiries`: id, student id, property id, room id, status (`pending`, `approved`, `declined`, `waitlisted`, `cancelled`), created at, updated at.
- `conversations`: id, student id, owner id, property id.
- `messages`: id, conversation id, sender id, body, sent at, read at.
- WhatsApp is a link built from the owner's phone number. It is not a separate message store.

### Reviews and reports

- `stays`: id, student id, property id, inquiry id, verified at.
- `reviews`: id, stay id, cleanliness, food, security, management, comment, owner reply, moderation status.
- A review is allowed only after a verified stay.
- `listing_reports`: id, property id, reporter id, reason, details, status.

### Verification

- `audits`: id, property id, auditor id, assigned by, status, check-in latitude, check-in longitude, check-in at, owner signature, compliance score, safety violation, decision, decided by, decided at.
- `audit_checklist_items`: id, audit id, item number, label, result, note. The checklist has 32 points.
- `audit_photos`: id, audit id, file reference, latitude, longitude, captured at, distance from property in meters.
- Audit photos must be captured live, GPS-tagged, and within 50 meters of the property.
- `verification_badges`: id, property id, audit id, issued at, expires at.
- Audit records are append-only. They cannot be edited or deleted.
- Approval requires a score of 85 percent or higher and no safety violation.
- Re-verification is due every 6 months.
- Rejected owners receive reasons and can resubmit.

### Subscription and payments

- `subscriptions`: id, owner id, plan (`basic`, `premium`), status, trial ends at, current period ends at.
- Premium is PKR 1,000 per month and gives featured placement.
- Early owners receive 3 months of Premium free.
- `payments`: id, subscription id, provider (`jazzcash`, `easypaisa`), amount, status, provider reference, paid at.
- `receipts`: id, payment id, receipt number, issued at.
- `subscription_reminders`: id, subscription id, remind at, sent at. The reminder is sent 7 days before expiry.
- On lapse, the plan returns to Basic.

### Owner operations

- `tenants`: id, property id, bed id, student name, phone, move-in date, status.
- `tenant_dues`: id, tenant id, month, amount due, amount paid, status.
- `owner_analytics_daily`: owner id, property id, date, listing views, inquiries.

### Admin and campus liaison

- `complaints`: id, type, related property id, reporter id, status, resolution.
- `disputes`: id, inquiry id, opened by, status, resolution.
- `user_suspensions`: id, user id, reason, suspended by, suspended at, lifted at.
- `activity_logs`: id, actor id, action, entity type, entity id, created at.
- `housing_demand_reports`: id, university id, period, demand count, notes, created by.
- `safety_reports`: id, university id, property id, score or note, created by.

### Notifications

- `notifications`: id, user id, channel (`push`, `sms`), event, payload, status, sent at.
- Events: booking updates, verification status, price changes, inquiries, and subscription expiry.

### Publication rule

A property is public only when `verification_status` is verified, a current badge exists, and the property is not delisted or suspended.

Female-only listings are marked clearly and require the female-warden safety check before approval.

## 10. Screen list

### Already built

These screens exist and use coral orange `#f2765a`.

1. Sign in: email and password, show or hide password, remember me, forgot password, continue with Google, sign up link, terms and conditions.
2. Home: logo, scrolling welcome banner, categories for hostels, rooms, and flats, latest hostel cards, floating add-user button, bottom navigation for Home, Search, Add, Chats, and Profile.
3. Search: city, area, nearest university, gender, property type, result count, sorting, grid or list view, and a filters button.

Hostel cards show photo, featured or premium badge, rating, title, gender tag, location, type, description, amenities, and monthly rent.

### Student screens still required

Splash or onboarding, sign up, OTP, forgot password, filters, map view, property detail, photo gallery or virtual tour, fee calculator, compare, saved listings, booking request, my bookings, chat list, chat, write review, report listing, notifications, profile, settings.

### Owner screens still required

Dashboard, CNIC and document upload, verification status, add or edit property, rooms and beds, pricing, photos, booking requests, tenant dues, reviews, analytics, subscription and payment.

### Auditor screens still required

Assigned audits, audit detail, GPS check-in, 32-point checklist, live photo capture, owner signature, submit or sync.

### Admin screens still required

Dashboard, audit dispatch, audit review, document approvals, users, listings, disputes and reports, review moderation, subscriptions, activity logs.

### Campus liaison screens still required

Housing demand, safety scores, reports.

## 11. Feature list

- Accounts: phone OTP, email login, Google login, password reset, role-based access, MFA for admin.
- Listings: hostels, rooms, and flats; gender policy; capacity; 24 amenities; photos; room and bed availability.
- Pricing: rent, electricity per unit or flat, meals, deposit, fee calculator.
- Search: city, area, university, gender, type, budget, occupancy, meals, AC, Wi-Fi, sorting.
- Maps: campus distance, walking and driving time, pin clusters, campus boundaries.
- Communication: in-app chat, WhatsApp link, push and SMS alerts.
- Booking: inquiry, approve, decline, waitlist, cancel, status tracking.
- Reviews: verified stay only; cleanliness, food, security, and management; owner reply.
- Verification: CNIC check, OCR, site visit, 32-point audit, GPS photos within 50 m, 85 percent score, verified badge, 6-month re-check.
- Owner tools: inventory, dues tracking, inquiry analytics.
- Monetization: free Basic, Premium PKR 1,000 per month, 3-month free trial, JazzCash or EasyPaisa, receipts, auto-downgrade.
- Admin: approvals, suspension, disputes, delisting, fraud monitoring, audit logs.

## 12. Business rules

- Unverified listings are never visible.
- Female-only listings are clearly marked, with safety checks for female warden supervision.
- Advertised monthly price must match the actual charge.
- Room availability must never be over-allocated.
- Audit records cannot be edited or deleted.
- Admin approval requires a compliance score of at least 85 percent and no safety violation.

## 13. Quality targets

These are product targets. They will be measured only for the parts that are actually built.

- Find a matching hostel in under 60 seconds.
- Search response under 300 ms with 500 concurrent users.
- App opens in under 2 seconds.
- Android app under 25 MB.
- 99.5 percent uptime.
- Personal data encrypted in storage and in transit.
- Owner application to completed audit within 48 hours.

## 14. Not in version 1

- Escrow for deposits.
- Smart locks or turnstiles.
- Cities outside Lahore.
- AI recommendations.
- Urdu interface.

## 15. Next step

Wait for the first task. After that task is completed, prepare Assignment 1. Do not implement the full feature list before that task is given.
