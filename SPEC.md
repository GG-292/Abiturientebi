# Abiturientebi — MVP Spec

Teacher platform bridging students and teachers, with business sponsorship of teachers.

## Stack
- Next.js (App Router) fullstack — Route Handlers / Server Actions for API
- MongoDB + Mongoose
- Tailwind CSS + shadcn/ui
- Auth: custom JWT (email + password, bcrypt hash, JWT in httpOnly cookie). Google sign-in (OAuth code flow, `/api/auth/google`).
- i18n: Georgian (default) + English via next-intl
- Deploy: Vercel (env: `MONGODB_URI`, `JWT_SECRET`)
- No file uploads in MVP (avatars/logos → initials placeholder; uploads phase 2)

## Audience
- Abiturients (national exam prep)
- School pupils, grades 1–12

## Roles
| Role | Signup | Approval |
|---|---|---|
| Student | open | none |
| Teacher | open | admin approves before profile/classes are public |
| Business (sponsor) | open | admin approves before badges show |
| Admin | seeded | — |

## Core flows

### Teacher
- Profile: name, bio, subjects (fields they tutor), experience, city.
- Create **class** (group course only):
  - title, subject, target grade/level (e.g. "Grade 11", "National exam"), description
  - format: online | offline (offline → city + address; online → meeting info)
  - schedule: start date, end date, weekly recurring slots (day + start time + end time)
  - session duration (derived from slots)
  - capacity (max students)
  - price per month (display only, no payments) or free
  - syllabus: ordered topic list; teacher marks topics done → progress %
- Dashboard: classes, active count / capacity, incoming applications, waitlist, timetable (calendar of all class sessions), sponsors, chat inbox.
- Approve / reject applications.

### Student
- Profile: name, current grade, school.
- Browse/search classes: filter by subject, grade/exam, city/online; text search (teacher name, class title).
- Class page: teacher, sponsor logos, schedule, syllabus + progress, `active / capacity`, price.
- **Apply** → message to teacher + grade/school auto-attached from profile.
- If class full → application goes to **waitlist**.
- Dashboard: application statuses, connected classes, personal timetable, chat.

### Application lifecycle
`pending → approved | rejected`; full class → `waitlisted`.
- Approve only if active < capacity.
- Approved = **connected**: enrollment created, 1-on-1 chat unlocked, sessions in student's timetable.

### Chat
- 1-on-1 teacher ↔ student, only for approved enrollments.
- Stored in MongoDB, client polls every few seconds (no websockets on Vercel).

### Sponsorship
- Teacher can have **many** sponsors → row of small logos/initials "Sponsored by X" on teacher card + profile; click → business public page.
- Three ways to create, all result in an active sponsorship:
  1. Business sends offer → teacher accepts
  2. Teacher sends request → business accepts
  3. Admin assigns directly
- Business dashboard: sponsored teachers, pending offers, **stats** (students reached across sponsored teachers' classes, # classes).

### Reviews
- Connected students rate teacher (1–5) + optional comment, one per enrollment. Average shown on teacher profile.

### Notifications
- In-app bell with unread count: new application, application decision, new message, sponsorship offer/decision, account approval.

### Admin
- Approve/reject teachers and businesses.
- Assign sponsorships.
- Ban users, hide classes.

## Data model (Mongoose collections)
- **User**: email, passwordHash, role (student|teacher|business|admin), status (pending|active|banned), name, locale
- **TeacherProfile**: userId, bio, subjects[], city, experience, ratingAvg, ratingCount
- **StudentProfile**: userId, grade, school
- **BusinessProfile**: userId, companyName, description, website
- **Class**: teacherId, title, subject, targetLevel, description, format, city, address, meetingInfo, startDate, endDate, slots[{day, start, end}], capacity, activeCount, price, topics[{title, done}], status (active|hidden|finished)
- **Application**: classId, studentId, teacherId, message, gradeSnapshot, schoolSnapshot, status (pending|approved|rejected|waitlisted), timestamps
- **Enrollment**: classId, studentId, teacherId, createdAt
- **Conversation**: teacherId, studentId, enrollmentId, lastMessageAt
- **Message**: conversationId, senderId, text, readAt
- **Sponsorship**: businessId, teacherId, initiatedBy (business|teacher|admin), status (pending|active|rejected|ended)
- **Review**: teacherId, studentId, enrollmentId, rating, comment
- **Notification**: userId, type, payload, readAt

Indexes: Class (subject, targetLevel, city, format, text on title), Application (classId, status), Message (conversationId, createdAt), Notification (userId, readAt).

## Out of MVP (phase 2)
Image uploads, online payments, email notifications, group chat, student leave / teacher remove student, realtime websockets.

## Open points
- Waitlist promotion: with no leave/remove in MVP, seats free only if teacher raises capacity → teacher manually approves from waitlist.
- Meeting info / address visibility: show only to connected students? (assumed yes)
