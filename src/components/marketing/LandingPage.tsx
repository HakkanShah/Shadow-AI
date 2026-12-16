"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  INSTALL_SECTION_ID,
  RELEASE_NOTES_URL,
  RELEASE_REPO_URL,
  WINDOWS_DOWNLOAD_URL,
} from "@/lib/site";
import s from "./landing.module.css";
import {
  ArrowUpRight,
  ArrowUpToLine,
  Download,
  ChevronDown,
  Layers,
  PanelsTopLeft,
  CodeXml,
  Play,
  Eye as View,
  Monitor,
  Cpu,
  MousePointerClick,
  Copy,
  Check,
} from "lucide-react";
import ThemeToggle from "../ThemeToggle";
import Logo from "../ShadowLogo";
import Eye from "./Eye";
import { ModeDemo } from "./ModeDemo";
type LatestReleasePayload = {
  version: string | null;
  publishedAt: string | null;
  releaseNotesUrl: string | null;
};

const formatPublishedLabel = (value: string | null): string | null => {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

function Header() {
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!expanded) return;
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) setExpanded(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [expanded]);

  return (
    <header
      ref={header}
      className={s.header}
      onKeyDown={(event) => {
        if (expanded && event.key === "Escape") {
          setExpanded(false);
          trigger.current?.focus();
        }
      }}
    >
      <Link href="/" className={s.brand}>
        <Logo size={44} />
        Shadow
      </Link>
      <button
        className={s.menuButton}
        ref={trigger}
        aria-expanded={expanded}
        aria-controls="main-nav"
        aria-label="Shadow navigation"
        onClick={() => setExpanded(!expanded)}
      >
        <Logo size={38} />
        Shadow
        <ChevronDown size={16} />
      </button>
      <nav id="main-nav" aria-label="Main" onClick={() => setExpanded(false)}>
        <a href="#modes">
          <Layers size={18} />
          Modes
        </a>
        <a href="#features">
          <PanelsTopLeft size={18} />
          Features
        </a>
        <a href={RELEASE_REPO_URL}>
          <CodeXml size={18} />
          GitHub <ArrowUpRight size={15} />
        </a>
      </nav>
      <div className={s.tools} onClick={() => setExpanded(false)}>
        <ThemeToggle />
        <a href={"#" + INSTALL_SECTION_ID} className={s.get}>
          <Download size={16} />
          Download
        </a>
      </div>
    </header>
  );
}

export default function LandingPage() {
  const [latestVersion, setLatestVersion] = useState<string | null>(null);
  const [latestPublishedAt, setLatestPublishedAt] = useState<string | null>(
    null,
  );
  const [latestReleaseNotesUrl, setLatestReleaseNotesUrl] =
    useState<string>(RELEASE_NOTES_URL);

  useEffect(() => {
    let cancelled = false;

    const loadLatestRelease = async () => {
      try {
        const response = await fetch("/api/release/latest", {
          cache: "no-store",
        });
        if (!response.ok) return;

        const payload = (await response.json()) as LatestReleasePayload;
        if (cancelled) return;

        if (payload.version) {
          setLatestVersion(payload.version);
        }
        if (payload.publishedAt) {
          setLatestPublishedAt(payload.publishedAt);
        }
        if (payload.releaseNotesUrl) {
          setLatestReleaseNotesUrl(payload.releaseNotesUrl);
        }
      } catch {
        // Fall back to generic latest-release copy.
      }
    };

    void loadLatestRelease();
    return () => {
      cancelled = true;
    };
  }, []);

  const latestVersionLabel = latestVersion ? `v${latestVersion}` : "latest";
  const publishedLabel = formatPublishedLabel(latestPublishedAt);
  const [paused, setPaused] = useState(false);
  const brand = (
    <Link href="/" className={s.brand}>
      <Logo size={38} />
      Shadow
    </Link>
  );
  const download = (
    <a className={s.primary} href={WINDOWS_DOWNLOAD_URL}>
      <WindowsIcon size={21} />
      Download for Windows
    </a>
  );
  return (
    <main id="top" className={s.page} data-paused={paused}>
      <section className={s.hero}>
        <Header />
        <div className={s.stage}>
          <Eye paused={paused} />
          <div className={s.copy}>
            <h1>
              Only you <br />
              see it<span>.</span>
            </h1>
            <p>
              Private AI notes and answers on your Windows desktop, hidden from
              screen sharing.
            </p>
            <div className={s.actions}>
              {download}
              <a href="#modes">
                <Play size={16} fill="currentColor" />
                See it in action
              </a>
            </div>
          </div>
        </div>
      </section>
      <ModeDemo paused={paused} logo={<Logo size={27} />} />
      <Features />
      <section className={s.install} id={INSTALL_SECTION_ID}>
        <small>Free during beta</small>
        <h2>Get Shadow.</h2>
        {download}
        <CopyInstallLink />
        <p>Windows 10 or 11 · 64-bit · Auto-updates</p>
        <a href={latestReleaseNotesUrl}>
          {latestVersion ? latestVersionLabel : "Latest release"}
          {publishedLabel && " · " + publishedLabel} <ArrowUpRight size={15} />
        </a>
        <p>macOS coming soon</p>
      </section>
      <footer>
        {brand}
        <nav aria-label="Footer">
          <a href="#modes">Modes</a>
          <a href="#features">Features</a>
          <a href={RELEASE_REPO_URL}>
            GitHub <ArrowUpRight size={15} />
          </a>
        </nav>
        <a className={s.up} href="#top" aria-label="Back to top">
          <ArrowUpToLine size={23} strokeWidth={2.2} aria-hidden="true" />
        </a>
        <div className={s.credits}>
          <span>©ShadowAI</span>
          <button
            className={s.motion}
            role="switch"
            aria-checked={!paused}
            onClick={() => setPaused(!paused)}
          >
            Motion
          </button>
        </div>
      </footer>
    </main>
  );
}
function WindowsIcon({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="white">
      <path d="M3 5.5 11 4v8H3zM12 4l9-1.5V12h-9zM3 13h8v8L3 19.5zM12 13h9v8.5L12 20z" />
    </svg>
  );
}

function CopyInstallLink() {
  const [state, setState] = useState<"copy" | "copied" | "manual">("copy");
  const url =
    typeof window === "undefined"
      ? ""
      : new URL("/#" + INSTALL_SECTION_ID, window.location.origin).href;
  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("copy"), 3000);
    return () => clearTimeout(timer);
  }, [state]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setState("copied");
    } catch {
      setState("manual");
    }
  }
  return (
    <div className={s.copyLink}>
      <button type="button" aria-live="polite" onClick={copy}>
        {state === "copied" ? (
          <>
            <Check size={17} />
            Link copied
          </>
        ) : (
          <>
            <Copy size={17} />
            Copy link for your PC
          </>
        )}
      </button>
      {state === "manual" && (
        <input
          aria-label="Install page link"
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
    </div>
  );
}

function Features() {
  const [shared, setShared] = useState(false);
  return (
    <section id="features" className={s.features}>
      <div className={s.intro}>
        <small>Screen sharing</small>
        <h2>
          Share your work.
          <br />
          Keep your notes.
        </h2>
        <p>
          See what others see when you share your screen in Zoom, Teams, Meet or
          OBS.
        </p>
      </div>
      <div className={s.compare}>
        <div className={s.switcher} role="group" aria-label="Screen preview">
          <button aria-pressed={!shared} onClick={() => setShared(false)}>
            <View size={17} />
            Your view
          </button>
          <button aria-pressed={shared} onClick={() => setShared(true)}>
            <Monitor size={17} />
            Shared screen
          </button>
        </div>
        <div className={s.screen} data-shared={shared}>
          <div className={s.deck}>
            <span>Quarterly review</span>
            <strong>Weekly signups</strong>
            <div className={s.chart} aria-hidden="true">
              {[24, 34, 30, 48, 42, 60, 56, 75, 69, 88, 98].map((height, i) => (
                <i key={i} style={{ height: height + "%" }} />
              ))}
            </div>
          </div>
          <div className={s.notes} aria-hidden={shared}>
            <b>
              <Logo size={24} />
              Shadow
            </b>
            Mention the April launch before sharing the forecast.
          </div>
        </div>
        <div className={s.legend} role="status">
          {shared
            ? "Your audience sees only the presentation."
            : "Your notes float above the presentation."}
        </div>
      </div>
      <div className={s.details}>
        <article>
          <Cpu />
          <h3>Run it locally</h3>
          <p>
            Whisper transcribes speech and Ollama generates answers on your PC.
            Cloud processing is optional.
          </p>
        </article>
        <article>
          <MousePointerClick />
          <h3>Click through Shadow</h3>
          <p>Advance a slide or edit a document without moving the overlay.</p>
        </article>
      </div>
    </section>
  );
}
