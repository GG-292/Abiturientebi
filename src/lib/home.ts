import "server-only";
import { WEEKDAYS, type Subject, type Weekday } from "@/lib/catalog";
import { searchClasses, type ClassView, type SponsorBadge, type TeacherSummary } from "@/lib/classes";

export type TimetableBlock = {
  classId: string;
  title: string;
  subject: Subject;
  day: Weekday;
  start: string;
  end: string;
  /** minutes from midnight */
  from: number;
  to: number;
  /** overlap lane within its day, and how many lanes that day needs */
  lane: number;
  lanes: number;
  place: string; // city key or "" for online
  online: boolean;
};

export type HomeSponsor = SponsorBadge & { teacherCount: number };

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

const TIMETABLE_MAX_CLASSES = 8;
const FEATURED_COUNT = 3;

/** Everything the home page shows, from real (or demo) data. Never throws on empty data. */
export async function getHomeData() {
  const [abit, all] = await Promise.all([
    searchClasses({ page: 1, level: "abiturient" }),
    searchClasses({ page: 1 }),
  ]);

  const teachers = new Map<string, TeacherSummary>([...all.teachers, ...abit.teachers]);
  const sponsorsByTeacher = new Map<string, SponsorBadge[]>([...all.sponsors, ...abit.sponsors]);

  // Timetable: abiturient groups first, then other open groups, capped.
  const seen = new Set<string>();
  const timetableClasses: ClassView[] = [];
  for (const c of [...abit.classes, ...all.classes]) {
    if (seen.has(c.id) || timetableClasses.length >= TIMETABLE_MAX_CLASSES) continue;
    seen.add(c.id);
    timetableClasses.push(c);
  }
  const blocks = buildBlocks(timetableClasses);

  // Featured: groups starting soonest from today first, then ones with open seats.
  const today = new Date().toISOString().slice(0, 10);
  const featured = [...all.classes]
    .sort((a, b) => rank(a, today) - rank(b, today) || a.startDate.localeCompare(b.startDate))
    .slice(0, FEATURED_COUNT);

  // Sponsors: unique approved businesses across teachers with open groups.
  const sponsorMap = new Map<string, HomeSponsor>();
  for (const list of sponsorsByTeacher.values()) {
    for (const s of list) {
      const cur = sponsorMap.get(s.businessId);
      if (cur) cur.teacherCount += 1;
      else sponsorMap.set(s.businessId, { ...s, teacherCount: 1 });
    }
  }

  return {
    blocks,
    featured,
    teachers,
    sponsorsByTeacher,
    sponsors: [...sponsorMap.values()].sort((a, b) => b.teacherCount - a.teacherCount || a.name.localeCompare(b.name)),
    totalOpen: all.total,
    abiturientOpen: abit.total,
  };
}

/** 0 = upcoming with seats, 1 = running with seats, 2 = full */
function rank(c: ClassView, today: string) {
  if (c.activeCount >= c.capacity) return 2;
  return c.startDate >= today ? 0 : 1;
}

function buildBlocks(classes: ClassView[]): TimetableBlock[] {
  const blocks: TimetableBlock[] = [];
  for (const c of classes) {
    for (const s of c.slots) {
      const from = minutes(s.start);
      const to = Math.max(minutes(s.end), from + 30);
      blocks.push({
        classId: c.id, title: c.title, subject: c.subject, day: s.day, start: s.start, end: s.end,
        from, to, lane: 0, lanes: 1, place: c.city, online: c.format === "online",
      });
    }
  }
  // Greedy lane assignment per overlap cluster, so only slots that actually collide share width.
  for (const day of WEEKDAYS) {
    const dayBlocks = blocks.filter((b) => b.day === day).sort((a, b) => a.from - b.from);
    let cluster: TimetableBlock[] = [];
    let laneEnds: number[] = [];
    let clusterEnd = -1;
    const close = () => {
      for (const b of cluster) b.lanes = Math.max(1, laneEnds.length);
      cluster = [];
      laneEnds = [];
    };
    for (const b of dayBlocks) {
      if (b.from >= clusterEnd) close();
      let lane = laneEnds.findIndex((end) => end <= b.from);
      if (lane === -1) lane = laneEnds.length;
      laneEnds[lane] = b.to;
      b.lane = lane;
      cluster.push(b);
      clusterEnd = Math.max(clusterEnd, b.to);
    }
    close();
  }
  return blocks.sort((a, b) => WEEKDAYS.indexOf(a.day) - WEEKDAYS.indexOf(b.day) || a.from - b.from);
}
