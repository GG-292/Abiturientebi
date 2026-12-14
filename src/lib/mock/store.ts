import "server-only";
import { Types } from "mongoose";
import type { ClassDoc } from "@/models/Class";
import type { Role } from "@/models/User";
import type { Weekday } from "@/lib/catalog";

/**
 * Demo mode: used when MONGODB_URI is not set. All data lives in memory and resets on
 * server restart. Lets the whole site be clicked through without a database.
 */
export const isMockMode = () => !process.env.MONGODB_URI;

export const DEMO_PASSWORD_NOTE = "Demo accounts have no password; use the demo login buttons.";

type MockUser = { id: string; email: string; name: string; role: Role; status: "pending" | "active" | "banned"; locale: "ka" | "en" };
type MockTeacherProfile = { userId: string; bio: string; subjects: string[]; city: string; experienceYears: number; ratingAvg: number; ratingCount: number };
type MockBusiness = { userId: string; companyName: string; description: string; website: string };
type MockSponsorship = { businessId: string; teacherId: string; status: "pending" | "active" | "rejected" | "ended"; initiatedBy: "business" | "teacher" | "admin" };
type MockEnrollment = { classId: string; studentId: string; teacherId: string };
export type MockClass = ClassDoc & { _id: Types.ObjectId };

type Store = {
  users: MockUser[];
  teacherProfiles: MockTeacherProfile[];
  businesses: MockBusiness[];
  sponsorships: MockSponsorship[];
  enrollments: MockEnrollment[];
  classes: MockClass[];
};

// Stable 24-hex ids so ObjectId.isValid() passes and URLs survive restarts.
const id = (prefix: string, n: number) => (prefix + String(n).padStart(24 - prefix.length, "0")).slice(0, 24);
export const oid = (s: string) => new Types.ObjectId(s);

const day = 24 * 60 * 60 * 1000;
const fromToday = (days: number) => {
  const d = new Date(Date.now() + days * day);
  return new Date(d.toISOString().slice(0, 10));
};

const T = (n: number) => id("a1", n); // teachers
const S = (n: number) => id("b2", n); // students
const B = (n: number) => id("c3", n); // businesses
const C = (n: number) => id("d4", n); // classes
export const DEMO_ADMIN_ID = id("e5", 1);

function buildStore(): Store {
  const users: MockUser[] = [
    { id: T(1), email: "nino.beridze@demo.ge", name: "ნინო ბერიძე", role: "teacher", status: "active", locale: "ka" },
    { id: T(2), email: "giorgi.kapanadze@demo.ge", name: "გიორგი კაპანაძე", role: "teacher", status: "active", locale: "ka" },
    { id: T(3), email: "tamar.lomidze@demo.ge", name: "თამარ ლომიძე", role: "teacher", status: "active", locale: "ka" },
    { id: T(4), email: "levan.jgharkava@demo.ge", name: "ლევან ჯღარკავა", role: "teacher", status: "active", locale: "ka" },
    { id: T(5), email: "mariam.tsiklauri@demo.ge", name: "მარიამ წიკლაური", role: "teacher", status: "active", locale: "ka" },
    { id: T(6), email: "davit.gelashvili@demo.ge", name: "დავით გელაშვილი", role: "teacher", status: "pending", locale: "ka" },
    { id: S(1), email: "ana.student@demo.ge", name: "ანა მაისურაძე", role: "student", status: "active", locale: "ka" },
    { id: S(2), email: "luka.student@demo.ge", name: "ლუკა ჩხეიძე", role: "student", status: "active", locale: "ka" },
    { id: B(1), email: "hello@sababooks.demo", name: "საბა ბუქსი", role: "business", status: "active", locale: "ka" },
    { id: B(2), email: "team@mtatsmindatech.demo", name: "მთაწმინდა ტექი", role: "business", status: "active", locale: "ka" },
    { id: B(3), email: "info@kolkhidacoffee.demo", name: "კოლხიდა ქოფი", role: "business", status: "active", locale: "ka" },
    { id: B(4), email: "new@biz.demo", name: "ახალი ბიზნესი", role: "business", status: "pending", locale: "ka" },
    { id: DEMO_ADMIN_ID, email: "admin@demo.ge", name: "ადმინი", role: "admin", status: "active", locale: "ka" },
  ];

  const teacherProfiles: MockTeacherProfile[] = [
    { userId: T(1), bio: "მათემატიკის მასწავლებელი 12 წლიანი გამოცდილებით. ვამზადებ ეროვნული გამოცდებისთვის.", subjects: ["math"], city: "Tbilisi", experienceYears: 12, ratingAvg: 4.8, ratingCount: 37 },
    { userId: T(2), bio: "ფიზიკა და ინფორმატიკა — პრაქტიკული ამოცანებით.", subjects: ["physics", "informatics"], city: "Batumi", experienceYears: 7, ratingAvg: 4.6, ratingCount: 18 },
    { userId: T(3), bio: "ქართული ენა და ლიტერატურა, ესეს წერა.", subjects: ["georgian"], city: "Tbilisi", experienceYears: 15, ratingAvg: 4.9, ratingCount: 52 },
    { userId: T(4), bio: "ინგლისური IELTS-ის და ეროვნული გამოცდებისთვის.", subjects: ["english"], city: "Kutaisi", experienceYears: 5, ratingAvg: 4.4, ratingCount: 9 },
    { userId: T(5), bio: "ბიოლოგია და ქიმია დაწყებითიდან აბიტურიენტამდე.", subjects: ["biology", "chemistry"], city: "Tbilisi", experienceYears: 9, ratingAvg: 0, ratingCount: 0 },
    { userId: T(6), bio: "ისტორია.", subjects: ["history"], city: "Gori", experienceYears: 3, ratingAvg: 0, ratingCount: 0 },
  ];

  const businesses: MockBusiness[] = [
    { userId: B(1), companyName: "Saba Books", description: "წიგნების მაღაზია", website: "" },
    { userId: B(2), companyName: "Mtatsminda Tech", description: "IT სკოლა", website: "" },
    { userId: B(3), companyName: "Kolkhida Coffee", description: "ყავის სახლი", website: "" },
    { userId: B(4), companyName: "New Biz LLC", description: "", website: "" },
  ];

  const sponsorships: MockSponsorship[] = [
    { businessId: B(1), teacherId: T(1), status: "active", initiatedBy: "business" },
    { businessId: B(2), teacherId: T(1), status: "active", initiatedBy: "admin" },
    { businessId: B(2), teacherId: T(2), status: "active", initiatedBy: "teacher" },
    { businessId: B(1), teacherId: T(3), status: "active", initiatedBy: "business" },
    { businessId: B(3), teacherId: T(3), status: "active", initiatedBy: "business" },
    { businessId: B(3), teacherId: T(4), status: "pending", initiatedBy: "business" },
    { businessId: B(4), teacherId: T(5), status: "active", initiatedBy: "teacher" }, // hidden: business pending
  ];

  const topics = (titles: string[], doneCount: number) =>
    titles.map((title, i) => ({ _id: new Types.ObjectId(), title, done: i < doneCount }));

  type Seed = {
    n: number; teacher: string; start: number; end: number; topics: ReturnType<typeof topics>;
    title: string; subject: string; targetLevel: string; description: string;
    format: "online" | "offline"; city: string; address: string; meetingInfo: string;
    slots: { day: Weekday; start: string; end: string }[];
    capacity: number; activeCount: number; pricePerMonth: number; status: "active" | "hidden" | "finished";
  };
  const seeds: Seed[] = [
    {
      n: 1, teacher: T(1), title: "მათემატიკა ეროვნული გამოცდებისთვის — ინტენსივი", subject: "math", targetLevel: "abiturient",
      description: "სრული მომზადება ეროვნული გამოცდებისთვის: ალგებრა, გეომეტრია, ალბათობა. ყოველ კვირა საცდელი ტესტი.",
      format: "offline", city: "Tbilisi", address: "ვაკე, ჭავჭავაძის გამზ. 12, ოთახი 3", meetingInfo: "",
      start: -40, end: 160, slots: [{ day: "mon", start: "18:00", end: "19:30" }, { day: "thu", start: "18:00", end: "19:30" }],
      capacity: 12, activeCount: 12, pricePerMonth: 180, status: "active",
      topics: topics(["რიცხვები და გამოთვლები", "ალგებრული გამოსახულებები", "განტოლებები", "უტოლობები", "ფუნქციები", "გეომეტრია: სამკუთხედები", "გეომეტრია: წრეწირი", "ალბათობა და სტატისტიკა", "საცდელი გამოცდა"], 4),
    },
    {
      n: 2, teacher: T(1), title: "მათემატიკა მე-9 კლასისთვის", subject: "math", targetLevel: "9",
      description: "სასკოლო პროგრამის გამყარება და ჩამორჩენის აღმოფხვრა.",
      format: "online", city: "", address: "", meetingInfo: "https://meet.google.com/demo-math-9",
      start: 7, end: 120, slots: [{ day: "sat", start: "11:00", end: "12:30" }],
      capacity: 8, activeCount: 3, pricePerMonth: 120, status: "active",
      topics: topics(["წილადები", "პროცენტები", "წრფივი განტოლება", "კოორდინატთა სიბრტყე"], 0),
    },
    {
      n: 3, teacher: T(1), title: "ზაფხულის მათემატიკა (დასრულებული)", subject: "math", targetLevel: "8",
      description: "", format: "online", city: "", address: "", meetingInfo: "",
      start: -180, end: -100, slots: [{ day: "tue", start: "10:00", end: "11:00" }],
      capacity: 10, activeCount: 9, pricePerMonth: 0, status: "finished",
      topics: topics(["განმეორება"], 1),
    },
    {
      n: 4, teacher: T(2), title: "ფიზიკა აბიტურიენტებისთვის", subject: "physics", targetLevel: "abiturient",
      description: "მექანიკა, თერმოდინამიკა, ელექტროობა — ამოცანების ამოხსნის ტექნიკით.",
      format: "offline", city: "Batumi", address: "ბათუმი, რუსთაველის ქ. 25", meetingInfo: "",
      start: -14, end: 150, slots: [{ day: "tue", start: "17:00", end: "18:30" }, { day: "fri", start: "17:00", end: "18:30" }],
      capacity: 10, activeCount: 6, pricePerMonth: 160, status: "active",
      topics: topics(["კინემატიკა", "დინამიკა", "ენერგია", "თერმოდინამიკა", "ელექტროსტატიკა", "დენი"], 2),
    },
    {
      n: 5, teacher: T(2), title: "პროგრამირება Python-ით დამწყებთათვის", subject: "informatics", targetLevel: "10",
      description: "ცვლადები, ციკლები, ფუნქციები და პატარა პროექტები.",
      format: "online", city: "", address: "", meetingInfo: "https://zoom.us/j/demo-python",
      start: 3, end: 90, slots: [{ day: "wed", start: "19:00", end: "20:30" }],
      capacity: 15, activeCount: 11, pricePerMonth: 100, status: "active",
      topics: topics(["შესავალი", "ცვლადები", "პირობები", "ციკლები", "ფუნქციები", "პროექტი"], 0),
    },
    {
      n: 6, teacher: T(3), title: "ქართული ენა და ლიტერატურა — ესე და ტესტი", subject: "georgian", targetLevel: "abiturient",
      description: "ესეს სტრუქტურა, არგუმენტაცია, ლიტერატურული ტექსტის ანალიზი და ტესტის სტრატეგიები.",
      format: "offline", city: "Tbilisi", address: "საბურთალო, პეკინის ქ. 41", meetingInfo: "",
      start: -60, end: 140, slots: [{ day: "mon", start: "16:00", end: "17:30" }, { day: "wed", start: "16:00", end: "17:30" }, { day: "sat", start: "12:00", end: "13:30" }],
      capacity: 14, activeCount: 10, pricePerMonth: 200, status: "active",
      topics: topics(["ესეს სტრუქტურა", "არგუმენტი", "ვეფხისტყაოსანი", "ვაჟა-ფშაველა", "ილია ჭავჭავაძე", "თანამედროვე პროზა", "ტესტის სტრატეგია", "საცდელი"], 6),
    },
    {
      n: 7, teacher: T(3), title: "ქართული მე-5 კლასისთვის", subject: "georgian", targetLevel: "5",
      description: "კითხვა, წერა და მართლწერა თამაშებით.",
      format: "online", city: "", address: "", meetingInfo: "https://meet.google.com/demo-geo-5",
      start: 10, end: 100, slots: [{ day: "sun", start: "11:00", end: "12:00" }],
      capacity: 6, activeCount: 0, pricePerMonth: 0, status: "active",
      topics: [],
    },
    {
      n: 8, teacher: T(4), title: "IELTS მომზადება (B2+)", subject: "english", targetLevel: "abiturient",
      description: "Reading, Listening, Writing Task 1 & 2, Speaking mock interviews.",
      format: "offline", city: "Kutaisi", address: "ქუთაისი, წერეთლის ქ. 8", meetingInfo: "",
      start: -7, end: 75, slots: [{ day: "tue", start: "19:00", end: "20:30" }, { day: "thu", start: "19:00", end: "20:30" }],
      capacity: 8, activeCount: 5, pricePerMonth: 220, status: "active",
      topics: topics(["Reading", "Listening", "Writing Task 1", "Writing Task 2", "Speaking"], 1),
    },
    {
      n: 9, teacher: T(4), title: "ინგლისური მე-3 კლასისთვის", subject: "english", targetLevel: "3",
      description: "", format: "online", city: "", address: "", meetingInfo: "",
      start: 20, end: 110, slots: [{ day: "sat", start: "10:00", end: "11:00" }],
      capacity: 6, activeCount: 2, pricePerMonth: 80, status: "hidden",
      topics: [],
    },
    {
      n: 10, teacher: T(5), title: "ბიოლოგია მე-11 კლასისთვის", subject: "biology", targetLevel: "11",
      description: "უჯრედი, გენეტიკა, ევოლუცია — ლაბორატორიული სამუშაოებით.",
      format: "offline", city: "Tbilisi", address: "დიდუბე, აღმაშენებლის გამზ. 150", meetingInfo: "",
      start: 0, end: 130, slots: [{ day: "fri", start: "15:00", end: "16:30" }],
      capacity: 10, activeCount: 4, pricePerMonth: 150, status: "active",
      topics: topics(["უჯრედი", "გენეტიკა", "ევოლუცია", "ეკოლოგია"], 0),
    },
    {
      n: 11, teacher: T(5), title: "ქიმია აბიტურიენტებისთვის", subject: "chemistry", targetLevel: "abiturient",
      description: "არაორგანული და ორგანული ქიმია, ამოცანები.",
      format: "online", city: "", address: "", meetingInfo: "https://meet.google.com/demo-chem",
      start: -21, end: 160, slots: [{ day: "mon", start: "20:00", end: "21:30" }, { day: "thu", start: "20:00", end: "21:30" }],
      capacity: 20, activeCount: 17, pricePerMonth: 140, status: "active",
      topics: topics(["ატომის აგებულება", "ქიმიური ბმა", "რეაქციები", "ხსნარები", "ორგანული ქიმია"], 2),
    },
    {
      n: 12, teacher: T(6), title: "საქართველოს ისტორია (მასწავლებელი ელოდება დადასტურებას)", subject: "history", targetLevel: "abiturient",
      description: "", format: "offline", city: "Gori", address: "გორი", meetingInfo: "",
      start: 5, end: 120, slots: [{ day: "wed", start: "15:00", end: "16:30" }],
      capacity: 10, activeCount: 0, pricePerMonth: 100, status: "active",
      topics: [],
    },
  ];

  const classes: MockClass[] = seeds.map(({ n, teacher, start, end, topics, ...rest }) => ({
    ...rest,
    _id: oid(C(n)),
    teacherId: oid(teacher),
    startDate: fromToday(start),
    endDate: fromToday(end),
    topics,
  })) as unknown as MockClass[];

  const enrollments: MockEnrollment[] = [
    { classId: C(1), studentId: S(1), teacherId: T(1) },
    { classId: C(6), studentId: S(1), teacherId: T(3) },
    { classId: C(4), studentId: S(2), teacherId: T(2) },
  ];

  return { users, teacherProfiles, businesses, sponsorships, enrollments, classes };
}

const g = globalThis as unknown as { _mockStore?: Store };
export const mockStore = (): Store => (g._mockStore ??= buildStore());

/** Accounts offered on the login page in demo mode. */
export const DEMO_ACCOUNTS = [
  { id: T(1), labelKey: "teacher" },
  { id: T(6), labelKey: "pendingTeacher" },
  { id: S(1), labelKey: "student" },
  { id: B(1), labelKey: "business" },
  { id: DEMO_ADMIN_ID, labelKey: "admin" },
] as const;
