import { useId, useState } from "react";
import { ArrowRight, Atom, Award, BookOpen, Bookmark, Check, ChevronDown, ChevronRight, Clock, Code, Dna, Flame, FlaskConical, Lock, MoreHorizontal, PenLine, Play, Rocket, Sigma, Target, Users } from "lucide-react";
import { go, courseStats, lessonState, useStore } from "@/lib/store.jsx";
import { addDays, cn, dueLabel, duration, fmtDay, num, plural, short, toMinutes } from "@/lib/utils.js";
import { Avatar, Button, Empty, Menu, Progress } from "@/components/ui/index.jsx";
import { CourseThumb, HeroArt } from "@/components/Art.jsx";
import { slotStatus } from "@/components/study.jsx";

const ICONS = { math: Sigma, phy: Atom, chem: FlaskConical, bio: Dna, cs: Code, eng: PenLine };
const iconFor = (id) => ICONS[id.replace(/\d+$/, "")] || BookOpen;
const GLYPHS = { math: "∫", phy: "λ", chem: "Δ", bio: "Ω", cs: "{ }", eng: "Aa" };

const SectionTitle = ({ children, action }) => (
  <div className="mb-3 flex min-h-9 items-center justify-between gap-3"><h2 className="min-w-0 truncate text-[15px] font-semibold text-muted">{children}</h2>{action}</div>
);
const TextLink = ({ children, onClick, className }) => <button onClick={onClick} className={cn("press group/link inline-flex min-h-9 items-center gap-1.5 text-sm font-bold whitespace-nowrap text-accent", className)}>{children}<ArrowRight size={15} aria-hidden="true" className="transition-transform duration-200 ease-out-strong group-hover/link:translate-x-1 motion-reduce:transition-none" /></button>;

/** Suggested courses, one at a time. The reader changes them, nothing rotates on its own. */
function Hero() {
  const { courses, saved, toggleSaved } = useStore();
  const [at, setAt] = useState(0);
  const picks = courses.map((c) => ({ c, s: courseStats(c) })).filter((x) => x.s.next).sort((a, b) => b.s.next.watched - a.s.next.watched).slice(0, 4);
  if (!picks.length) {
    return <section className="grid items-center gap-6 py-8 lg:grid-cols-2"><div><h1 className="text-4xl font-extrabold tracking-[-0.03em] md:text-5xl">{courses.length ? "All caught up" : "Your courses start here"}</h1><p className="mt-3 max-w-[48ch] text-muted">{courses.length ? "You have finished every lesson. Review a course whenever you like." : "When your school enrols you, your first suggested course appears on this page."}</p><Button className="mt-6" onClick={() => go("courses")}>View my courses</Button></div><div className="mx-auto w-full max-w-md max-lg:hidden"><HeroArt /></div></section>;
  }
  const i = Math.min(at, picks.length - 1);
  const { c, s } = picks[i];
  const isSaved = saved.has(c.id);
  return (
    <section aria-label="Suggested for you" className="grid items-center gap-x-6 gap-y-2 py-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:py-6">
      <div key={c.id} className="page-in min-w-0">
        <p className="text-sm font-medium text-muted">Suggested for you</p>
        <h1 dir="auto" title={c.title} className="mt-2 line-clamp-3 text-[38px] leading-[1.06] font-extrabold tracking-[-0.032em] break-words md:text-[54px]">{c.title}</h1>
        <p dir="auto" className="mt-4 line-clamp-3 max-w-[52ch] break-words text-muted">{c.sub ? `${c.sub}. ` : ""}Up next: {s.next.title}, lesson {s.next.n} of {s.total} with {c.tutor}.</p>
        {s.pct ? <div className="mt-4 flex max-w-sm items-center gap-3"><Progress value={s.pct} label={`${c.title} progress`} /><span className="shrink-0 text-[13px] font-bold">{s.pct}%</span></div> : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={() => go(`lesson/${c.id}/${s.next.id}`)}><Play size={15} className="fill-current" aria-hidden="true" />{s.pct ? "Resume course" : "Start course"}</Button>
          <Button variant="outline" aria-pressed={isSaved} onClick={() => toggleSaved(c.id)}><Bookmark size={16} className={cn(isSaved && "fill-current")} aria-hidden="true" />{isSaved ? "Saved" : "Save"}</Button>
          <Button variant="ghost" onClick={() => go(`courses/${c.id}`)}>View syllabus</Button>
        </div>
        {picks.length > 1 ? (
          <div role="group" aria-label="Other suggestions" className="mt-6 flex gap-1">
            {picks.map((p, k) => <button key={p.c.id} onClick={() => setAt(k)} aria-pressed={k === i} aria-label={`Show ${p.c.title}`} className="grid h-8 w-11 place-items-center"><span className={cn("h-1.5 w-full rounded-full transition-colors", k === i ? "bg-brand" : "bg-line-strong")} /></button>)}
          </div>
        ) : null}
      </div>
      <div key={`art-${c.id}`} className="mx-auto w-full max-w-[460px] max-lg:order-first max-lg:max-w-[300px]"><HeroArt glyph={GLYPHS[c.id.replace(/\d+$/, "")]} /></div>
    </section>
  );
}

function CourseStrip() {
  const { courses } = useStore();
  if (!courses.length) return null;
  const list = [...courses].sort((a, b) => b.students - a.students).slice(0, 4);
  return (
    <section aria-label="Trending courses">
      <SectionTitle action={<TextLink onClick={() => go("courses")}>All courses</TextLink>}>Trending in your school</SectionTitle>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {list.map((c) => {
          const hours = Math.round(c.lessons.reduce((n, l) => n + l.mins, 0) / 60);
          return (
            <li key={c.id} className="min-w-0">
              <button onClick={() => go(`courses/${c.id}`)} className="press group flex w-full items-center gap-3.5 rounded-lg border border-line bg-card p-3 text-left hover:border-line-strong hover:bg-sunken">
                <CourseThumb course={c} icon={iconFor(c.id)} className="size-[68px]" />
                <span className="min-w-0">
                  <span dir="auto" title={c.title} className="line-clamp-2 text-sm leading-snug font-bold break-words">{c.title}</span>
                  <span className="mt-1.5 flex items-center gap-3 text-xs text-muted"><span className="flex items-center gap-1 whitespace-nowrap"><Clock size={12} aria-hidden="true" />{plural(hours, "hour")}</span><span className="flex items-center gap-1 whitespace-nowrap" title={`${num(c.students)} students`}><Users size={12} aria-hidden="true" />{short(c.students)}</span></span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** A photo in logo duotone, with an oversized headline running across it. */
function Feature({ photo, title, text, action, onClick }) {
  return (
    <article className="group relative isolate flex min-h-64 min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-[#1f1f28] text-white">
      <div aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 w-[56%] overflow-hidden max-sm:w-[46%] bg-[#1747ff]">
        <img src={photo} alt="" loading="lazy" onError={(e) => e.currentTarget.remove()} className="size-full object-cover opacity-90 mix-blend-luminosity grayscale transition-transform duration-700 ease-out-strong group-hover:scale-[1.04] motion-reduce:transition-none" />
        <span className="absolute inset-0 bg-gradient-to-br from-[#25bdf8]/45 to-[#1747ff]/55 mix-blend-multiply" />
      </div>
      <h3 className="line-clamp-2 px-4 pt-4 pl-[34%] text-[clamp(28px,3vw,42px)] leading-[0.98] font-extrabold tracking-[-0.03em] break-words [text-shadow:0_2px_14px_rgba(0,0,0,0.35)]">{title}</h3>
      <div className="mt-auto ml-[56%] flex min-w-0 flex-col items-start gap-1 p-4 max-sm:ml-[46%] max-sm:p-3">
        <p dir="auto" className="line-clamp-4 text-[13px] leading-snug font-medium break-words">{text}</p>
        <TextLink onClick={onClick} className="text-[#38c6fb]">{action}</TextLink>
      </div>
    </article>
  );
}

function NextClassFeature() {
  const { agendaFor, courseById, now, notify } = useStore();
  let slot = null;
  for (let o = 0; o < 14 && !slot; o++) slot = agendaFor(o).filter((s) => s.kind === "live" && courseById(s.course)).sort((a, b) => toMinutes(a.start) - toMinutes(b.start)).find((s) => slotStatus(s, now) !== "past") ?? null;
  const photo = "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=700&q=75&auto=format&fit=crop";
  if (!slot) return <Feature photo={photo} title="Live class" text="No live class is planned. New sessions appear here." action="Open schedule" onClick={() => go("schedule")} />;
  const status = slotStatus(slot, now);
  const when = slot.offset === 0 ? "Today" : fmtDay(addDays(slot.offset), { weekday: "long" });
  return <Feature photo={photo} title="Live class" text={`${when} at ${slot.start}. ${slot.title} with ${courseById(slot.course).tutor}.`} action={status === "open" ? "Join now" : "Remind me"} onClick={() => notify(status === "open" ? "Opening the live class room" : `We will remind you before ${slot.start}`)} />;
}

function DeadlineFeature() {
  const { assignments, courseById } = useStore();
  const due = assignments.filter((a) => a.status === "todo" && courseById(a.course)).sort((a, b) => a.due - b.due);
  const late = due.filter((a) => a.due < 0).length;
  // The count and date lead, so a long title can never push them out of the card.
  const text = due.length ? `${plural(due.length, "assignment")} open${late ? `, ${num(late)} overdue` : ""}. Next due ${dueLabel(due[0].due)}: ${due[0].title}.` : "Nothing is due. New assignments appear here.";
  return <Feature photo="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=75&auto=format&fit=crop" title="Beat the deadline" text={text} action="View assignments" onClick={() => go("assignments")} />;
}

function BadgeCard() {
  const { student, setOverlay } = useStore();
  const into = student.xp % 1000;
  const badges = [[Rocket, "Early bird", true], [Award, "Quiz ace", true], [Flame, "Two week streak", student.streak >= 14], [Target, "Course finisher", false]];
  return (
    <article className="flex min-h-64 min-w-0 flex-col rounded-lg border border-line bg-card">
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-5 text-center">
        <Avatar name={student.name} img={student.img} size={64} />
        <p className="text-sm font-bold">Level {num(student.level)} <span className="ml-2 font-medium text-muted">{num(student.xp)} XP</span></p>
        <div className="w-full"><Progress value={into / 10} label="Progress to the next level" /><p className="mt-1.5 text-xs text-muted">{num(1000 - into)} XP to level {num(student.level + 1)}</p></div>
        <ul className="flex justify-center gap-2.5">
          {badges.map(([Icon, name, earned]) => <li key={name} title={`${name}${earned ? ", earned" : ", not yet earned"}`} aria-label={`${name}, ${earned ? "earned" : "locked"}`} className={cn("grid size-11 place-items-center rounded-full", earned ? "bg-brand" : "bg-sunken text-muted")}><Icon size={19} aria-hidden="true" /></li>)}
        </ul>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-1.5">
        <TextLink onClick={() => go("profile")}>All badges and awards</TextLink>
        <button onClick={() => setOverlay("streak")} className="press min-h-9 text-sm font-semibold text-muted hover:text-ink">Streak</button>
      </div>
    </article>
  );
}

/** One course per row. Opening a row shows the lessons around where you are. */
function CourseRow({ course, open, onToggle }) {
  const { saved, toggleSaved, notify } = useStore();
  const s = courseStats(course);
  const panel = useId();
  const from = Math.max(0, Math.min((s.next?.n ?? s.total) - 2, s.total - 3));
  const start = () => go(s.next ? `lesson/${course.id}/${s.next.id}` : `courses/${course.id}`);
  return (
    <li className="rounded-lg border border-line bg-card">
      <div className="flex min-h-[64px] items-center gap-1 pr-2 pl-2">
        <button onClick={onToggle} aria-expanded={open} aria-controls={panel} className="press grid min-w-0 flex-1 grid-cols-[22px_40px_minmax(0,1fr)] items-center gap-x-3 py-2.5 text-left md:grid-cols-[22px_40px_minmax(0,1.5fr)_minmax(0,1fr)_88px]">
          <ChevronRight size={17} aria-hidden="true" className={cn("text-muted transition-transform duration-200 ease-out-strong motion-reduce:transition-none", open && "rotate-90")} />
          <CourseThumb course={course} icon={iconFor(course.id)} className="size-10 [&>svg:last-child]:mt-0 [&>svg:last-child]:size-5" />
          <span className="min-w-0"><span dir="auto" title={course.title} className="block truncate text-sm font-bold">{course.title}</span><span className="block truncate text-xs text-muted">{s.done} of {plural(s.total, "lesson")}<span className="md:hidden"> · {s.pct}%</span></span></span>
          <span className="max-md:hidden"><Progress value={s.pct} label={`${course.title} progress`} /></span>
          <span className="text-right text-sm font-bold max-md:hidden">{s.pct}%</span>
        </button>
        <Menu trigger={<button aria-label={`Options for ${course.title}`} className="press grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-sunken hover:text-ink"><MoreHorizontal size={19} /></button>}
          items={[["open", "Open course", () => go(`courses/${course.id}`)], ["next", s.next ? (s.pct ? "Resume lesson" : "Start first lesson") : "Review course", start], ["save", saved.has(course.id) ? "Remove from saved" : "Save course", () => toggleSaved(course.id)], ["ask", "Message tutor", () => notify("Message sent to your tutor")]]} />
      </div>
      <div id={panel} inert={!open} className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-drawer motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="min-h-0 overflow-hidden">
          <ul className="mx-3 grid grid-cols-1 gap-1 border-t border-line py-3">
            {course.lessons.slice(from, from + 3).map((l) => {
              const state = lessonState(course, l);
              return (
                <li key={l.id} className="flex items-center gap-3 rounded-md bg-sunken/60 px-3 py-2">
                  <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold", state === "done" ? "bg-brand" : "bg-sunken text-muted")}>{state === "done" ? <Check size={14} strokeWidth={2.8} aria-label="Done" /> : state === "locked" ? <Lock size={12} aria-label="Locked" /> : l.n}</span>
                  <span dir="auto" title={l.title} className={cn("min-w-0 flex-1 truncate text-sm font-semibold", state === "locked" && "text-muted")}>{l.title}</span>
                  <span className="shrink-0 text-xs text-muted max-sm:hidden">{duration(l.mins)}</span>
                  {state === "open" ? <Button size="sm" onClick={start}>{l.watched ? "Resume" : "Start"}</Button> : null}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </li>
  );
}

const PERIODS = { week: ["This week", 1, 4], month: ["This month", 4.1, 11], all: ["All time", 38, Infinity] };

function Progression() {
  const { courses, assignments, hours, courseById } = useStore();
  const [period, setPeriod] = useState("week");
  const [tab, setTab] = useState("active");
  const [open, setOpen] = useState(null);
  const [limit, setLimit] = useState(6);
  const [label, factor, cap] = PERIODS[period];
  const stats = courses.map((c) => ({ c, s: courseStats(c) }));
  const done = stats.reduce((n, x) => n + x.s.done, 0);
  const figures = [["Study time", `${num(Number((hours.reduce((n, [, h]) => n + h, 0) * factor).toFixed(1)))} h`, "schedule"], ["Lessons completed", num(Math.min(done, cap)), "courses"], ["Lessons pending", num(stats.reduce((n, x) => n + x.s.total - x.s.done, 0)), "courses"], ["Assignments open", num(assignments.filter((a) => a.status === "todo" && courseById(a.course)).length), "assignments"]];
  const list = stats.filter((x) => x.s.status === tab);
  return (
    <section aria-label="Your progress">
      <SectionTitle action={<Menu trigger={<button aria-label="Period" className="press flex h-9 items-center gap-2 rounded-md border border-line bg-card px-3 text-sm font-semibold hover:bg-sunken">{label}<ChevronDown size={15} aria-hidden="true" /></button>} items={Object.entries(PERIODS).map(([k, v]) => [k, v[0], () => setPeriod(k), period === k])} />}>Your progress</SectionTitle>
      <dl className="grid grid-cols-2 overflow-hidden rounded-lg border border-line bg-card lg:grid-cols-4">
        {figures.map(([name, value, to], i) => (
          <div key={name} className={cn("min-w-0 border-line", i % 2 === 1 && "border-l", i > 1 && "max-lg:border-t", i > 0 && "lg:border-l")}>
            <button onClick={() => go(to)} className="press flex size-full flex-col px-4 py-3.5 text-left hover:bg-sunken"><dd className="max-w-full truncate text-2xl font-extrabold tracking-[-0.02em]">{value}</dd><dt className="max-w-full truncate text-xs text-muted">{name}</dt></button>
          </div>
        ))}
      </dl>
      <div role="group" aria-label="Filter courses" className="mt-4 mb-3 flex flex-wrap gap-2">
        {[["active", "In progress"], ["completed", "Completed"], ["new", "Not started"]].map(([k, text]) => <button key={k} aria-pressed={tab === k} onClick={() => { setTab(k); setOpen(null); setLimit(6); }} className="press h-9 rounded-md border border-line bg-card px-4 text-sm font-semibold text-muted hover:text-ink aria-pressed:border-transparent aria-pressed:bg-ink aria-pressed:text-bg">{text}</button>)}
      </div>
      {list.length ? <ul className="grid grid-cols-1 gap-2">{list.slice(0, limit).map(({ c }) => <CourseRow key={c.id} course={c} open={open === c.id} onToggle={() => setOpen((v) => (v === c.id ? null : c.id))} />)}</ul>
        : <div className="rounded-lg border border-line bg-card"><Empty icon={BookOpen} title={courses.length ? "No courses here" : "No courses yet"} body={courses.length ? "Choose another filter." : "When your school enrols you, your courses appear here."} /></div>}
      {list.length > limit ? <div className="mt-4 text-center"><Button variant="outline" onClick={() => setLimit((n) => n + 6)}>Show more ({num(list.length - limit)} left)</Button></div> : null}
    </section>
  );
}

export default function Dashboard() {
  return (
    <div className="flex flex-col gap-8">
      <Hero />
      <CourseStrip />
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.72fr)]">
        <NextClassFeature />
        <DeadlineFeature />
        <div className="grid lg:max-xl:col-span-2"><BadgeCard /></div>
      </div>
      <Progression />
    </div>
  );
}
