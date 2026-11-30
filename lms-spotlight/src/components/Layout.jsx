import { useEffect, useMemo, useState } from "react";
import { Dialog as D } from "radix-ui";
import { Award, Bell, BookOpen, CalendarDays, Check, ChevronDown, CircleCheck, ClipboardList, Compass, CornerDownLeft, Flame, Moon, PlayCircle, Search, Sun, Trophy, UserRound } from "lucide-react";
import { go, lessonState, scenario, useStore } from "@/lib/store.jsx";
import { SCENARIOS } from "@/data/scenarios.js";
import { cn, num, plural } from "@/lib/utils.js";
import { Avatar, Badge, Button, Dialog, Empty, Menu, Popover, Tooltip } from "./ui/index.jsx";

export const NAV = [["today", "Explore", Compass], ["courses", "My courses", BookOpen], ["schedule", "Schedule", CalendarDays], ["assignments", "Assignments", ClipboardList], ["leaderboard", "Leaderboard", Trophy], ["profile", "Profile", UserRound]];
const GROUPS = [["Learn", NAV.slice(0, 3)], ["My stuff", NAV.slice(3)]];
const current = (route) => (route[0] === "lesson" ? "courses" : route[0]);

export function Sidebar({ route }) {
  const { assignments, student, setOverlay } = useStore();
  const open = assignments.filter((a) => a.status === "todo").length;
  const active = current(route);
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-line bg-side px-3 py-5 md:flex xl:px-5">
      <a href="#/today" aria-label="Skillmount, go to Explore" className="press flex h-11 shrink-0 items-center max-xl:justify-center xl:px-2">
        <img src="./logo-icon.png" alt="" width="34" height="32" className="size-8 object-contain xl:hidden" />
        <img src="./logo-light.png" alt="" width="124" height="36" className="h-9 w-auto max-xl:hidden dark:hidden" />
        <img src="./logo-dark.png" alt="" width="124" height="36" className="hidden h-9 w-auto dark:xl:block" />
      </a>
      <nav aria-label="Primary" className="mt-8 flex flex-col gap-7">
        {GROUPS.map(([title, items]) => (
          <div key={title} className="flex flex-col gap-0.5">
            <p className="mb-2 text-[11px] font-semibold tracking-[0.04em] text-muted max-xl:sr-only xl:px-2">{title}</p>
            {items.map(([key, label, Icon]) => (
              <a key={key} href={`#/${key}`} title={label} aria-current={active === key ? "page" : undefined}
                className="press relative flex h-11 items-center gap-3 rounded-md px-2 text-[15px] font-semibold hover:bg-sunken aria-[current=page]:text-accent max-xl:justify-center max-xl:px-0">
                <Icon size={18} aria-hidden="true" />
                <span className="max-xl:sr-only">{label}</span>
                {key === "assignments" && open ? <span className="bg-brand ml-auto rounded px-1.5 text-[11px] font-bold max-xl:absolute max-xl:top-0.5 max-xl:right-0">{open > 99 ? "99+" : open}</span> : null}
              </a>
            ))}
          </div>
        ))}
      </nav>
      <div className="mt-auto pt-6">
        <div className="rounded-lg bg-sunken p-4 max-xl:hidden">
          <p className="text-[13px] leading-snug"><span className="font-bold">{num(student.streak)} day streak.</span> <span className="text-muted">Study today to keep it going.</span></p>
          <Button size="sm" className="mt-3" onClick={() => setOverlay("streak")}>View streak</Button>
        </div>
        <Tooltip label="View streak"><button onClick={() => setOverlay("streak")} aria-label="View streak" className="press mx-auto grid size-11 place-items-center rounded-md bg-sunken xl:hidden"><Flame size={19} className="fill-streak text-streak" /></button></Tooltip>
      </div>
    </aside>
  );
}

export function StreakDialog() {
  const { student, overlay, setOverlay } = useStore();
  return (
    <Dialog open={overlay === "streak"} onOpenChange={(v) => !v && setOverlay(null)} title={`${num(student.streak)} day streak`} description={`Your longest so far is ${plural(student.longest, "day")}. Open a lesson each day to keep it.`}>
      <div className="grid grid-cols-5 gap-2">
        {[-2, -1, 0, 1, 2].map((o) => {
          const day = student.streak + o;
          if (day < 1) return <span key={o} />;
          return <div key={o} className="flex flex-col items-center gap-1.5"><span className={cn("grid aspect-square w-full max-w-12 place-items-center rounded-lg text-sm font-bold", o < 0 ? "bg-tint text-tint-ink" : o === 0 ? "bg-brand" : "border border-dashed border-line-strong text-muted")}>{o < 0 ? <Check size={18} aria-label="Done" /> : day}</span><span className="text-xs text-muted">Day {num(day)}</span></div>;
        })}
      </div>
      <ul className="mt-5 grid gap-2">
        {[[7, "Bronze flame"], [14, "Silver flame"], [30, "Gold flame"]].map(([d, name]) => <li key={d} className="flex items-center gap-3 rounded-lg border border-line p-3"><Award size={20} className={cn("shrink-0", student.streak >= d ? "text-streak" : "text-muted")} aria-hidden="true" /><span className="flex-1 text-sm font-semibold">{name}</span><Badge tone={student.streak >= d ? "good" : "neutral"}>{student.streak >= d ? "Earned" : `${d - student.streak} to go`}</Badge></li>)}
      </ul>
      <Button className="mt-5 w-full" onClick={() => setOverlay(null)}>Keep going</Button>
    </Dialog>
  );
}

const iconButton = "press relative grid size-11 shrink-0 place-items-center rounded-md hover:bg-sunken";

export function Topbar() {
  const { notices, readNotice, theme, setTheme, student, notify } = useStore();
  const unread = notices.filter((n) => n.unread).length;
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  return (
    <header className="flex items-center gap-1 px-4 pt-4 md:px-8">
      <a href="#/today" aria-label="Skillmount, go to Explore" className="press mr-auto flex h-11 shrink-0 items-center md:hidden">
        <img src="./logo-light.png" alt="" width="111" height="32" className="h-8 w-auto max-[374px]:hidden dark:hidden" />
        <img src="./logo-dark.png" alt="" width="111" height="32" className="hidden h-8 w-auto max-[374px]:!hidden dark:block" />
        <img src="./logo-icon.png" alt="" width="32" height="30" className="size-8 object-contain min-[375px]:hidden" />
      </a>
      <button onClick={() => window.dispatchEvent(new CustomEvent("open-search"))} aria-label="Search (Ctrl K)" className={cn(iconButton, "md:ml-auto")}><Search size={19} /></button>
      <Tooltip label={dark ? "Light mode" : "Dark mode"}><button onClick={() => setTheme(dark ? "light" : "dark")} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className={iconButton}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button></Tooltip>
      <Popover trigger={<button aria-label={`Notifications, ${unread} unread`} className={iconButton}><Bell size={19} />{unread ? <span className="bg-brand absolute top-1.5 right-1.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-bold">{unread > 9 ? "9+" : unread}</span> : null}</button>}>
        <div className="flex items-center justify-between gap-2 px-3 pt-1 pb-2">
          <h2 className="font-bold">Notifications</h2>
          <Button variant="link" size="link" disabled={!unread} onClick={() => readNotice()}>Mark all as read</Button>
        </div>
        {notices.length ? (
          <ul className="max-h-[60vh] overflow-y-auto">
            {notices.map((n) => (
              <li key={n.id}>
                <button onClick={() => readNotice(n.id)} className="flex w-full gap-3 rounded-lg p-3 text-left hover:bg-sunken">
                  <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.unread ? "bg-accent" : "bg-transparent")} aria-label={n.unread ? "Unread" : "Read"} />
                  <span className="min-w-0 flex-1"><span dir="auto" className="line-clamp-2 text-sm font-semibold break-words">{n.title}</span><span className="line-clamp-2 text-[13px] text-muted">{n.body}</span></span>
                  <span className="shrink-0 text-xs whitespace-nowrap text-muted">{n.ago}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : <Empty icon={CircleCheck} title="You are all caught up" body="Class reminders and results appear here." />}
      </Popover>
      <Menu trigger={
        <button aria-label="Account menu" className="press ml-2 flex h-11 min-w-0 shrink-0 items-center gap-2.5 rounded-md bg-card py-1 pr-3 pl-1.5 ring-1 ring-line hover:bg-sunken max-sm:pr-1.5">
          <Avatar name={student.name} img={student.img} size={30} className="rounded-md" />
          <span dir="auto" className="max-w-44 truncate text-sm font-semibold max-sm:hidden">{student.name}</span>
          <ChevronDown size={15} className="shrink-0 text-muted max-sm:hidden" aria-hidden="true" />
        </button>
      } items={[["profile", "Profile and settings", () => go("profile")], ["saved", "My courses", () => go("courses")], ["out", "Sign out", () => notify("Signed out (demo only)")]]} />
    </header>
  );
}

export function MobileNav({ route }) {
  const active = current(route);
  return (
    <nav aria-label="Primary mobile" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-side px-1 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] md:hidden">
      {NAV.slice(0, 5).map(([key, label, Icon]) => (
        <a key={key} href={`#/${key}`} aria-current={active === key ? "page" : undefined} className="press flex h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-md text-[11px] font-semibold text-muted aria-[current=page]:text-accent">
          <Icon size={19} aria-hidden="true" /><span className="max-w-full truncate px-0.5">{key === "courses" ? "Courses" : key === "assignments" ? "Tasks" : key === "leaderboard" ? "Rank" : label}</span>
        </a>
      ))}
    </nav>
  );
}

/** Ctrl/Cmd+K is used constantly, so it appears at once with no animation. */
export function SearchDialog() {
  const { courses } = useStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  useEffect(() => {
    const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((v) => !v); } };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey); window.addEventListener("open-search", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("open-search", onOpen); };
  }, []);
  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    const pages = NAV.map(([key, label, Icon]) => ({ id: key, label, hint: "Page", to: key, Icon }));
    if (!term) return pages;
    const out = pages.filter((p) => p.label.toLowerCase().includes(term));
    for (const c of courses) {
      if (`${c.title} ${c.sub} ${c.tutor}`.toLowerCase().includes(term)) out.push({ id: c.id, label: c.title, hint: "Course", to: `courses/${c.id}`, Icon: BookOpen });
      for (const l of c.lessons) if (l.title.toLowerCase().includes(term)) out.push({ id: l.id, label: l.title, hint: c.code, to: lessonState(c, l) === "locked" ? `courses/${c.id}` : `lesson/${c.id}/${l.id}`, Icon: PlayCircle });
      if (out.length > 30) break;
    }
    return out.slice(0, 8);
  }, [q, courses]);
  useEffect(() => { if (!open) { setQ(""); setCursor(0); } }, [open]);
  const pick = (item) => { setOpen(false); go(item.to); };
  return (
    <D.Root open={open} onOpenChange={setOpen}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-black/65" />
        <D.Content className="fixed top-[12vh] left-1/2 z-50 w-[min(580px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-xl border border-line bg-surface shadow-2xl outline-none">
          <D.Title className="sr-only">Search</D.Title>
          <D.Description className="sr-only">Search pages, courses and lessons</D.Description>
          <div className="flex items-center gap-3 border-b border-line px-4">
            <Search size={18} className="shrink-0 text-muted" aria-hidden="true" />
            <input autoFocus value={q} role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-activedescendant={items[cursor] ? `cmd-${items[cursor].id}` : undefined} aria-label="Search pages, courses and lessons" placeholder="Search pages, courses and lessons" className="h-14 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
              onChange={(e) => { setQ(e.target.value); setCursor(0); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setCursor((i) => Math.min(i + 1, items.length - 1)); }
                if (e.key === "ArrowUp") { e.preventDefault(); setCursor((i) => Math.max(i - 1, 0)); }
                if (e.key === "Enter" && items[cursor]) pick(items[cursor]);
              }} />
            <kbd className="rounded border border-line px-1.5 text-xs text-muted">Esc</kbd>
          </div>
          <ul id="cmd-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
            {items.map((item, i) => (
              <li key={item.id} id={`cmd-${item.id}`} role="option" aria-selected={i === cursor}>
                <button tabIndex={-1} onClick={() => pick(item)} onPointerMove={() => setCursor(i)} className={cn("flex h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm", i === cursor && "bg-brand")}>
                  <item.Icon size={17} className="shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate font-semibold">{item.label}</span>
                  <span className="max-w-[35%] shrink-0 truncate text-xs opacity-75">{item.hint}</span>
                  <CornerDownLeft size={14} className={cn("shrink-0", i !== cursor && "invisible")} aria-hidden="true" />
                </button>
              </li>
            ))}
            {!items.length ? <li><Empty title="No matches" body={`Nothing matches “${q}”. Try a course or lesson name.`} /></li> : null}
          </ul>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

export function Toast() {
  const { toast } = useStore();
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex justify-center px-4 md:bottom-6">
      {toast ? <div key={toast.key} className="toast flex max-w-full items-center gap-2.5 rounded-lg bg-frame px-4 py-3 text-sm font-semibold text-white shadow-xl ring-1 ring-white/15"><CircleCheck size={18} className="shrink-0 text-sky" aria-hidden="true" /><span className="min-w-0 break-words">{toast.message}</span></div> : null}
    </div>
  );
}

/** Development-only data switch for stress testing. Not included in production builds. */
export function ScenarioSwitch() {
  const labels = { demo: "Demo data", worst: "Worst case", empty: "Empty", one: "One", many: "1,000+ rows" };
  const set = (k) => { const u = new URL(window.location.href); if (k === "demo") u.searchParams.delete("data"); else u.searchParams.set("data", k); window.location.assign(u.toString()); };
  return (
    <div role="group" aria-label="Test data" className="fixed right-2 bottom-20 z-40 flex max-w-[calc(100vw-16px)] gap-0.5 overflow-x-auto rounded-lg bg-neutral-200 p-0.5 font-[system-ui] text-xs shadow-lg md:bottom-1">
      {Object.keys(SCENARIOS).map((k) => <button key={k} onClick={() => set(k)} aria-pressed={scenario === k} className="h-6 rounded-md px-2.5 whitespace-nowrap text-neutral-600 aria-pressed:bg-white aria-pressed:text-neutral-900">{labels[k]}</button>)}
    </div>
  );
}
