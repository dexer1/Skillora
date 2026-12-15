"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, BookOpen, ChevronDown, ChevronRight, CirclePlay, Clock3, Compass, Gift, GraduationCap,
  House, LayoutGrid, Menu, Moon, PanelLeft, Search, Settings, Star, Sun, TrendingUp,
} from "lucide-react";
import { categories, type Instructor } from "@/lib/course";
import { Avatar } from "@/components/ui/avatar";
import { Dialog } from "@/components/ui/dialog";
import styles from "./shell.module.css";

type Props = {
  mode: "supabase" | "demo" | "unconfigured";
  displayName?: string;
  initialTheme: "light" | "dark";
  initialCompact: boolean;
  instructors: Instructor[];
  titles: Record<string, string>;
  previewSlug?: string;
  children: React.ReactNode;
};
type Panel = "settings" | "categories" | "navigation" | "instructors";

const collections = [
  { name: "Trending", icon: TrendingUp, param: "sort=trending" },
  { name: "Top rated", icon: Star, param: "sort=rated" },
  { name: "New releases", icon: Clock3, param: "sort=newest" },
  { name: "Free courses", icon: Gift, param: "price=free" },
];

function savePreference(key: string, value: string) {
  document.cookie = `${key}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}

function Brand() {
  return (
    <Link className={styles.brand} href="/" aria-label="Skillora home">
      <Image src="/icon.svg" alt="" width={35} height={35} unoptimized />
      <span>Skillora</span>
    </Link>
  );
}

export function AppShell({ mode, displayName, initialTheme, initialCompact, instructors, titles, previewSlug, children }: Props) {
  const [theme, setTheme] = useState(initialTheme);
  const [compact, setCompact] = useState(initialCompact);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [searching, setSearching] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const [, route, slug] = pathname.split("/");
  const title = Object.hasOwn(titles, slug) ? titles[slug] : "";
  const labels: Record<string, string> = {
    learn: "Learning preview", courses: "Courses", explore: "Explore", account: "My account",
    login: "Log in", signup: "Sign up", "verify-email": "Verify email", "forgot-password": "Password help",
    "reset-password": "Reset password",
  };
  const crumb = Object.hasOwn(labels, route) ? labels[route] : "Home";
  const learningLink = `/learn/${previewSlug}`;
  const selection = route === "explore" ? params.toString() : "";
  const demo = mode === "demo";

  function toggleTheme() {
    const value = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = value;
    savePreference("theme", value);
    setTheme(value);
  }

  function toggleSidebar() {
    savePreference("sidebar", compact ? "expanded" : "compact");
    setCompact(!compact);
  }

  function openSearch() {
    // Reveal the mobile input before focusing it within the same user gesture.
    if (!search.current?.getClientRects().length) flushSync(() => setSearching(true));
    search.current?.select();
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && !document.querySelector("dialog[open]")) {
        event.preventDefault();
        openSearch();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function instructorLink(instructor: Instructor) {
    return (
      <Link className={styles.item} key={instructor.name} onClick={() => setPanel(null)}
        href={`/explore?instructor=${encodeURIComponent(instructor.name)}`}
        aria-current={route === "explore" && params.get("instructor") === instructor.name ? "page" : undefined}
        aria-label={instructor.name} title={instructor.name}>
        <Avatar instructor={instructor} size={26} /><span>{instructor.name}</span>
      </Link>
    );
  }

  const navigation = (
    <nav className={styles.navigation} aria-label="Main">
      <Link href="/" className={styles.item} aria-label="Home" title="Home" aria-current={!route ? "page" : undefined}>
        <House size={20} /><span>Home</span>
      </Link>
      <Link href="/explore" className={styles.item} title="Explore" aria-label="Explore"
        aria-current={route === "explore" && !collections.some(c => c.param === selection) && !params.has("instructor") ? "page" : undefined}>
        <Compass size={20} /><span>Explore</span>
      </Link>
      <button className={styles.item} title="Categories" aria-label="Categories" onClick={() => setPanel("categories")}>
        <LayoutGrid size={20} /><span>Categories</span><ChevronRight className={styles.trailing} size={15} />
      </button>
      {previewSlug && (
        <Link className={styles.item} href={learningLink} title="Learning preview" aria-label="Learning preview"
          aria-current={route === "learn" ? "page" : undefined}>
          <BookOpen size={20} /><span>Learning preview</span>
        </Link>
      )}
      <div className={styles.group}>
        <h2>Discover</h2>
        {collections.filter(c => demo || !["sort=trending", "sort=rated"].includes(c.param)).map(({ name, icon: Icon, param }) => (
          <Link key={name} className={styles.item} href={`/explore?${param}`} aria-label={name} title={name}
            aria-current={selection === param ? "page" : undefined}>
            <Icon size={20} /><span>{name}</span>
          </Link>
        ))}
      </div>
      {instructors.length > 0 && (
        <div className={`${styles.group} ${styles.instructors}`}>
          <h2>Instructors</h2>
          {instructors.slice(0, 3).map(instructorLink)}
          {instructors.length > 3 && <button className={styles.item} aria-label="Show all instructors" title="All instructors" onClick={() => setPanel("instructors")}>
            {compact ? <GraduationCap size={21} /> : <ChevronDown size={18} />}<span>Show all</span>
          </button>}
        </div>
      )}
    </nav>
  );

  return (
    <div className={`${styles.shell} ${compact ? styles.compact : ""}`}>
      <a href="#content" className={styles.skip}>Skip to content</a>
      <aside aria-label="Sidebar" className={styles.sidebar}>
        <Brand />
        {navigation}
        <div className={styles.foot}>
          <button className={styles.item} aria-label="Settings" title="Settings" onClick={() => setPanel("settings")}>
            <Settings size={20} /><span>Settings</span>
          </button>
        </div>
      </aside>
      <header className={`${styles.header} ${searching ? styles.searching : ""}`}>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <button className="icon-btn" onClick={toggleSidebar} aria-label={compact ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!compact}>
            <PanelLeft size={20} />
          </button>
          <i />
          {title ? (
            <><Link href={route === "learn" ? `/courses/${slug}` : "/explore"}>{route === "learn" ? "Course" : crumb}</Link>
              <ChevronRight size={15} /><span title={title}>{title}</span></>
          ) : <span>{crumb}</span>}
          {demo && <small className={styles.demo}>Demo</small>}
        </nav>
        <div className={styles.mobileBrand}><Brand />{demo && <small className={styles.demo}>Demo</small>}</div>
        <form role="search" className={styles.search} onSubmit={event => {
          event.preventDefault();
          const query = search.current!.value.trim();
          router.push(query ? `/explore?q=${encodeURIComponent(query)}` : "/explore");
          search.current?.blur();
          setSearching(false);
        }}>
          <button type="button" className={styles.back} onClick={() => setSearching(false)} aria-label="Close search">
            <ArrowLeft size={21} />
          </button>
          <button type="submit" aria-label="Search courses"><Search size={19} /></button>
          <input type="search" key={params.get("q") ?? ""} defaultValue={params.get("q") ?? ""} name="q"
            aria-label="Search courses and instructors" maxLength={120} ref={search}
            placeholder="Search courses, instructors..."
            onKeyDown={event => { if (event.key === "Escape") { search.current?.blur(); setSearching(false); } }} />
          <kbd>⌘ K</kbd>
        </form>
        <div className={styles.controls}>
          <button className={`icon-btn ${styles.mobileSearch}`} onClick={openSearch} aria-label="Open search"><Search size={22} /></button>
          <button className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
            {theme === "dark" ? <Sun size={21} /> : <Moon size={20} />}
          </button>
          <i />
          {displayName ? (
            <Link href="/account" className={styles.account} aria-label="My account" title={displayName}>
              <span className={styles.initial}>{Array.from(displayName)[0].toUpperCase()}</span>
              <ChevronRight size={16} />
            </Link>
          ) : mode !== "unconfigured" ? (
            <div className={styles.authLinks}>
              <Link href="/login">Log in</Link>
              <Link className="btn btn-primary" href="/signup">Sign up</Link>
            </div>
          ) : (
            <button className={styles.account} aria-label="Display settings" onClick={() => setPanel("settings")}>
              <Settings size={20} />
            </button>
          )}
        </div>
      </header>
      <main id="content" tabIndex={-1}>{children}</main>
      <nav className={styles.bottom} aria-label="Mobile">
        <Link href="/" aria-current={!route ? "page" : undefined}><House />Home</Link>
        <Link href="/explore" aria-current={route === "explore" ? "page" : undefined}><Compass />Explore</Link>
        {displayName && <Link href="/account" aria-current={route === "account" ? "page" : undefined}><GraduationCap />Account</Link>}
        {previewSlug && <Link href={learningLink} aria-current={route === "learn" ? "page" : undefined}><CirclePlay />Preview</Link>}
        <button onClick={() => setPanel("navigation")}><Menu />Menu</button>
      </nav>
      {panel && (
        <Dialog key={panel} title={{ settings: "Settings", categories: "Categories", navigation: "Menu", instructors: "Instructors" }[panel]}
          close={() => setPanel(null)}>
          {panel === "navigation" && (
            <div onClick={event => { if ((event.target as Element).closest("a")) setPanel(null); }}>
              {navigation}
              <button className={styles.item} onClick={() => setPanel("settings")}><Settings size={20} />Settings</button>
            </div>
          )}
          {panel === "categories" && categories.map(category => (
            <Link className={styles.item} key={category} href={`/explore?category=${encodeURIComponent(category)}`} onClick={() => setPanel(null)}>
              {category}<ChevronRight className={styles.trailing} size={16} />
            </Link>
          ))}
          {panel === "instructors" && instructors.map(instructorLink)}
          {panel === "settings" && (
            <>
              <button className={styles.item} onClick={toggleTheme} role="switch" aria-checked={theme === "dark"}>
                <Moon size={20} />Dark theme <span className={styles.toggle} />
              </button>
              <button className={`${styles.item} ${styles.desktopOnly}`} onClick={toggleSidebar} role="switch" aria-checked={compact}>
                <PanelLeft size={20} />Compact sidebar <span className={styles.toggle} />
              </button>
              {demo && <div className="mt-5 rounded-xl bg-elevated p-4 text-sm text-secondary">
                <strong className="mb-1 block text-[var(--text)]">Demo mode</strong>
                These courses, profiles, prices and ratings are fictional examples. Accounts and purchases are unavailable.
              </div>}
            </>
          )}
        </Dialog>
      )}
    </div>
  );
}
