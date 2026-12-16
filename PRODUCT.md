# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Students:** Georgian school pupils (grades 1–12) and abiturients preparing for the national exams (ეროვნული გამოცდები). Often on a phone. Job: find a group class for a subject and level, see schedule, seats, price and syllabus, then apply.
- **Parents:** frequently the ones paying the monthly fee; evaluate whether a teacher is credible. No separate account role yet (deliberately deferred).
- **Teachers / tutors:** create an account (admin-approved), publish group classes, manage applications, track syllabus progress.
- **Businesses / sponsors:** local companies that sponsor teachers and want visible credit for it.
- **Admin:** approves teachers and businesses, assigns sponsorships.

## Product Purpose

A bridge between students and teachers in Georgia: teachers publish structured group classes, students apply to a specific class, and the teacher approves, after which they are connected (chat, address/meeting link, timetable). Success: a student finds a fitting class and gets approved; a teacher fills seats; a sponsor is visibly credited.

## Positioning

Trust and sponsorship together, which a Facebook group or a generic tutor list cannot offer truthfully:
- admin-verified teachers, public syllabus with real progress, honest seat counts (active / capacity, waitlist when full);
- local businesses sponsor teachers, with sponsor credit shown on teachers' classes.

## Operating Context

- Georgian is the default UI language, English secondary. Georgian script throughout.
- Classes are group courses: weekly recurring slots between start and end dates, online or in person (city + address shown only to approved students).
- Price is shown per month for information only; payment happens outside the platform.
- Deploy target Vercel; Next.js + MongoDB. Demo mode with sample data exists when no database is configured.

## Capabilities and Constraints

- Built: JWT auth, roles, class create/edit, topic progress, class status, public search with filters (subject, grade/level, format, city, text), class detail page, sponsor badges, demo mode.
- Not built yet: applications/waitlist flow, chat (polling), timetable, reviews, notifications, admin and business tools, teacher profile editor, image uploads.
- Terminology: "კლასი" in Georgian also means school grade; product groups need a distinct word.
- Open: parent role (deferred), Google sign-in (later), online payments (out of scope).

## Brand Commitments

- Name: აბიტურიენტები / Abiturientebi. Kept. No logo yet; wordmark only.

## Evidence on Hand

- Nothing real yet: no real teachers, sponsors, logos, photos, ratings or statistics. All current content is demo data (`src/lib/mock/store.ts`). Never present invented numbers, testimonials or sponsor names as real.

## Product Principles

1. Trust is shown, not claimed: verification, progress and seat counts must be visible facts on the page.
2. The marketplace is the product: students should see real classes as early as possible.
3. Phone first for students; desktop comfort for teachers editing classes.
4. Honest states: full means full, finished is not an error, unbuilt features are labeled plainly.
5. Sponsors get real, visible credit without drowning out the class information.

## Accessibility & Inclusion

- Georgian and English text must both fit without overflow; Georgian words run long.
- Minors are a core audience: contact details and addresses stay private until approval.
