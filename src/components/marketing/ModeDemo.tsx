import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  Folder,
  Globe,
  LayoutGrid,
  Search,
  Wifi,
  AudioLines,
  CodeXml,
  MessagesSquare,
  Calculator,
  ScanText,
  RotateCcw,
  ArrowLeft,
  Pause,
  Play,
  Mic,
  Video,
  Phone,
  Camera,
  CheckCheck,
  Check,
  MousePointer2,
  FileText,
  Minus,
  Square,
  X,
} from "lucide-react";
import s from "./demo.module.css";
const modes = [
  {
    name: "Q&A",
    icon: ScanText,
    title: "Ask a question.",
    detail: "Watch a spoken question turn into a short chat exchange.",
  },
  {
    name: "Aptitude",
    icon: Calculator,
    title: "See the math.",
    detail:
      "Shadow captures a practice problem, sends the screenshot and works through the answer.",
  },
  {
    name: "Coding",
    icon: CodeXml,
    title: "Read the editor.",
    detail:
      "Follow a JavaScript prompt from the editor to a solution with example output.",
  },
  {
    name: "Interview",
    icon: MessagesSquare,
    title: "Practice out loud.",
    detail:
      "Shadow picks up the interviewer’s question and drafts a sample answer as you practice.",
  },
  {
    name: "Meeting",
    icon: AudioLines,
    title: "Follow the call.",
    detail:
      "Review notes, meeting minutes, a suggested reply and a summary of the decision.",
  },
];
type Mode = (typeof modes)[number];

function Wave() {
  return (
    <div className={s.wave} aria-hidden="true">
      {Array.from({ length: 25 }, (_, i) => (
        <i
          key={i}
          style={{
            height: 5 + Math.sin(i * 77) ** 2 * 16,
            animationDelay: -i * 0.21 + "s",
          }}
        />
      ))}
    </div>
  );
}

function Stream({
  text,
  time,
  speed = 75,
}: {
  text: string;
  time: number;
  speed?: number;
}) {
  const words = text.split(" ");
  const count = Math.floor(time / speed) + 1;
  const complete = count >= words.length;
  return (
    <>
      <span aria-hidden="true">{words.slice(0, count).join(" ")}</span>
      {!complete && <i className={s.caret} />}
      <span className={s.sr} role="status">
        {complete ? text : ""}
      </span>
    </>
  );
}

const records = [
  {
    name: "Notes",
    title: "Live notes",
    text: "Maya will send the estimate on Friday.\nThe team agreed to review it on Monday.",
  },
  {
    name: "Minutes",
    title: "Minutes of meeting",
    text: "Project review · Maya and Leo\nDecision — Review costs on Monday.\nAction — Maya to send the estimate by Friday.",
  },
  {
    name: "Reply",
    title: "Suggested reply",
    text: "Thanks, Maya. I’ll put a review on the calendar for Monday. Could you include the cost breakdown in Friday’s estimate?",
  },
  {
    name: "Summary",
    title: "Meeting summary",
    text: "The team scheduled a Monday cost review so everyone can read Maya’s revised estimate over the weekend.",
  },
];
const interviewer = "Tell me about a time you fixed a slow application.";
const question = "What’s the difference between memory and storage?";
const appTitles: Record<string, string> = {
  Aptitude: "Math practice · 04 / 12",
  Coding: "unique.js — Editor",
  Interview: "Interview · Jordan",
  Meeting: "Project review · Maya & Leo",
};

function Source({ mode, time }: { mode: Mode; time: number }) {
  const name = mode.name;
  const meeting = name === "Meeting";
  const capture = name === "Aptitude" || name === "Coding";
  const scanning = capture && time >= 900 && time < 2700;
  return (
    <div className={s.source}>
      <div className={s.bar}>
        <mode.icon size={16} />
        {appTitles[name]}
        <span />
        <Minus />
        <Square />
        <X />
      </div>
      <div className={s.content}>
        {name === "Coding" ? (
          <div className={s.editor}>
            <b>JS　unique.js</b>
            <pre>
              <span>
                {"// Remove duplicate IDs.\n// Keep the original order."}
              </span>
              {"\n"}
              <em>const</em> ids = [3, 1, 3, 2]{"\n"}
              <em>function</em> unique(ids) {"{\n  "}
              {time > 5700 ? (
                <Stream
                  text="return [...new Set(ids)]"
                  time={time - 5700}
                  speed={150}
                />
              ) : (
                <i className={s.caret} />
              )}
              {"\n}"}
            </pre>
            {time > 6450 && (
              <div className={s.success}>
                <Check /> Test passed · [3, 1, 2]
              </div>
            )}
          </div>
        ) : name === "Aptitude" ? (
          <div className={s.test}>
            A jacket costs $72 after a 20% discount. What was its original
            price?
            <div className={s.answers}>
              {["A　$80", "B　$86.40", "C　$90", "D　$96"].map((opt, i) => (
                <span key={opt} data-right={time >= 5300 && i === 2}>
                  {opt}
                  {time >= 5300 && i === 2 && <Check size={15} />}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className={s.call}>
            <div className={s.camera}>
              <span>
                {meeting ? "Maya" : "Jordan"}{" "}
                {(!meeting || time < 2800) && time < 4100 && <Wave />}
              </span>
              {meeting && (
                <div
                  className={s.guest}
                  data-active={time >= 2800 && time < 4700}
                >
                  Leo
                </div>
              )}
            </div>
            <div className={s.controls}>
              <Mic />
              <Video />
              <Phone />
            </div>
          </div>
        )}
        {scanning && <div className={s.scan} />}
      </div>
    </div>
  );
}
function Output({
  mode,
  time,
  manual,
}: {
  mode: Mode;
  time: number;
  manual: () => void;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  const name = mode.name;
  if (name === "Meeting") {
    const index =
      choice ?? (time < 5100 ? 0 : time < 7700 ? 1 : time < 10300 ? 2 : 3);
    return (
      <>
        <div className={s.tabs}>
          {records.map(({ name }, i) => (
            <button
              key={name}
              aria-pressed={index === i}
              onClick={() => {
                manual();
                setChoice(i);
              }}
            >
              {name}
            </button>
          ))}
        </div>
        {index === 0 && choice === null ? (
          <div className={s.lines}>
            <b>Maya · 10:24</b>
            <Stream
              text="I’ll send the revised estimate Friday."
              speed={180}
              time={time}
            />
            {time > 1750 && (
              <>
                <b>Leo · 10:25</b>
                <Stream
                  text="Let’s review costs on Monday."
                  speed={180}
                  time={time - 1750}
                />
              </>
            )}
            {time > 3100 && (
              <div className={s.success}>
                <Check /> Review scheduled for Monday
              </div>
            )}
          </div>
        ) : (
          <div className={s.reply} key={index} aria-live="polite">
            <b>
              <FileText />
              {records[index].title}
            </b>
            {records[index].text}
          </div>
        )}
      </>
    );
  }
  if (name === "Coding" || name === "Aptitude") {
    const coding = name === "Coding";
    return (
      <>
        <div className={s.status}>
          <Camera />
          {time < 1580
            ? "Scanning selection…"
            : time < 2250
              ? "Capture sent"
              : "Analysis complete"}
        </div>
        {time >= 1580 && (
          <div className={s.attachment}>
            <FileText />
            {coding ? "unique.js" : "Question 04"}.png <CheckCheck />
          </div>
        )}
        {time >= 2250 && (
          <div className={s.reply}>
            {coding ? (
              <>
                <b>JavaScript</b>
                <pre>
                  <Stream
                    text="return [...new Set(ids)]"
                    speed={160}
                    time={time - 2250}
                  />
                </pre>
                {time >= 3000 && (
                  <Stream
                    time={time - 3000}
                    text="Set keeps the first occurrence of each ID. Spread the values back into an array."
                  />
                )}
              </>
            ) : (
              <>
                <b>C　$90</b>
                <Stream
                  text="You paid 80% of the original price."
                  time={time - 2250}
                />
                <div className={s.fraction}>
                  <span>80% paid</span>20%
                </div>
                {time > 3300 && <strong>$72 ÷ 0.80 = $90</strong>}
              </>
            )}
          </div>
        )}
      </>
    );
  }
  const interview = name === "Interview";
  return (
    <>
      <div className={s.status}>
        {time < 2250 ? (
          <>
            <Mic />
            {interview ? "Interviewer" : "Listening"}
            <Wave />
          </>
        ) : (
          <>
            <CheckCheck />
            Question sent
          </>
        )}
      </div>
      <div className={s.bubble}>
        <Stream
          text={interview ? interviewer : question}
          speed={195}
          time={time}
        />
      </div>
      {time >= 2900 && (
        <div className={s.reply}>
          <b>{interview ? "Suggested answer" : "Shadow"}</b>
          <Stream
            time={time - 2900}
            speed={100}
            text={
              interview
                ? "I combined repeated database calls into one query. Our dashboard went from four seconds to 800 milliseconds."
                : "Memory holds what you’re using right now. Storage keeps your files even when you turn the computer off."
            }
          />
        </div>
      )}
    </>
  );
}
const duration = (mode: Mode) => (mode.name === "Meeting" ? 14600 : 9500);

export function ModeDemo({
  paused,
  logo,
}: {
  paused: boolean;
  logo: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [run, replay] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [picker, setPicker] = useState(true);
  const [time, setTime] = useState(0);
  const elapsed = useRef(0);
  const desktop = useRef<HTMLDivElement>(null);
  const mode = modes[index];
  const still = paused || reduce;
  const playing = visible && !hold && !still;
  const end = duration(mode);
  const position = still ? end : time;

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    function sync() {
      setVisible(inView && !document.hidden);
      setReduce(media.matches);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.35;
        sync();
      },
      { threshold: 0.35 },
    );
    observer.observe(desktop.current!);
    document.addEventListener("visibilitychange", sync);
    media.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      media.removeEventListener("change", sync);
    };
  }, []);
  useEffect(() => {
    if (!playing) return;
    if (picker) {
      if (!auto) return;
      const timer = setTimeout(() => setPicker(false), 1900);
      return () => clearTimeout(timer);
    }
    const start = performance.now() - elapsed.current;
    const timer = setInterval(() => {
      const next = Math.min(end, performance.now() - start);
      elapsed.current = next;
      setTime(next);
      if (next === end) {
        clearInterval(timer);
        if (auto) {
          elapsed.current = 0;
          setTime(0);
          setIndex((i) => (i + 1) % modes.length);
        }
      }
    }, 70);
    return () => clearInterval(timer);
  }, [playing, picker, auto, index, end, run]);
  function choose(i: number) {
    setAuto(false);
    setHold(false);
    setPicker(false);
    elapsed.current = 0;
    setTime(0);
    setIndex(i);
    replay((n) => n + 1);
  }
  function showPicker() {
    setPicker(true);
    elapsed.current = 0;
    setTime(0);
    setAuto(false);
    setHold(false);
  }
  function resume() {
    if (picker) setIndex(0);
    if (!auto && !picker && time >= end) choose((index + 1) % modes.length);
    setHold(false);
    setAuto(true);
  }
  return (
    <section
      id="modes"
      className={s.modes}
      aria-label="Interactive demo"
      data-static={still}
      data-playing={playing}
    >
      <div className={s.selector} aria-label="Choose a mode">
        {modes.map(({ name, icon: Icon }, i) => (
          <button
            key={name}
            aria-pressed={!picker && index === i}
            onClick={() => choose(i)}
          >
            <Icon />
            {name}
          </button>
        ))}
      </div>
      <div ref={desktop} className={s.desktop}>
        {picker ? (
          <div className={s.picker}>
            <div className={s.toolbar}>
              <strong>{logo}Shadow</strong>Demo
            </div>
            <h3>Choose a mode</h3>
            <div className={s.grid}>
              {modes.map(({ name, icon: Icon }, i) => (
                <button
                  key={name}
                  aria-label={"Open " + name}
                  onFocus={() => setAuto(false)}
                  onClick={() => choose(i)}
                >
                  <Icon />
                  {name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            className={s.scene}
            data-chat={mode.name === "Q&A"}
            key={index + "-" + run}
          >
            {mode.name !== "Q&A" && <Source mode={mode} time={position} />}
            <div className={s.overlay}>
              <div className={s.toolbar}>
                <button aria-label="Back to modes" onClick={showPicker}>
                  <ArrowLeft size={17} />
                </button>
                <strong>{logo}Shadow</strong>
                <mode.icon size={15} />
                {mode.name}
              </div>
              <div className={s.body}>
                <Output
                  mode={mode}
                  time={Math.max(0, position - 1000)}
                  manual={() => setAuto(false)}
                />
              </div>
            </div>
            <MousePointer2
              aria-hidden="true"
              fill="white"
              className={s.pointer}
            />
          </div>
        )}
        <div className={s.taskbar} aria-hidden="true">
          <LayoutGrid color="#68baff" />
          <Search />
          <Folder fill="#ffc951" color="#ffe78a" />
          <Globe color="#6ae6d6" />
          {logo}
          <span>
            <Wifi />
            10:24
          </span>
        </div>
      </div>
      {!still && (
        <div className={s.player}>
          <button
            onClick={() =>
              hold ? setHold(false) : !auto ? resume() : setHold(true)
            }
          >
            {hold || !auto ? <Play /> : <Pause />}
            {hold ? "Resume" : auto ? "Pause tour" : "Play all"}
          </button>
          <div className={s.track}>
            <i
              style={{
                transform: "scaleX(" + (picker ? 0 : position / end) + ")",
              }}
            />
          </div>
          <button
            disabled={picker}
            aria-label="Replay demo"
            onClick={() => choose(index)}
          >
            <RotateCcw />
          </button>
        </div>
      )}
      <div className={s.caption}>
        <h2>{picker ? "See Shadow at work." : mode.title}</h2>
        <p>
          {picker ? "Pick a mode or watch the tour." : mode.detail} All inputs
          are simulated.
        </p>
      </div>
    </section>
  );
}
