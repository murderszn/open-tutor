import { createClassroomBackup } from './lib/classroomBackup.js';
import { downloadFile } from './components/AppUI.jsx';
import { getCloudScope, isAuthenticated } from './lib/api.js';
import { Component, Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from "react";
import { HashRouter, Link, NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ClassroomProvider, useClassroom } from "./state/Classroom.jsx";
import { getPreferences, preferenceOwner } from "./state/preferences.js";
import { routeFocusKey } from "./state/editorSync.js";
import { EmptyState, Card, Button, LearnerSelect } from "./components/AppUI.jsx";
import { CloudSyncModal } from "./components/CloudSyncModal.jsx";
import { Avatar } from "./components/Avatar.jsx";
import { GeminiTutorSidebar } from "./components/GeminiTutorSidebar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Access from "./pages/auth/Access.jsx";
import OnboardingWizard from "./pages/auth/OnboardingWizard.jsx";
import Schedule from "./pages/parent/Schedule.jsx";
import Grading from "./pages/parent/Grading.jsx";
import Reports from "./pages/parent/Reports.jsx";
import Today from "./pages/student/Today.jsx";
import Settings from "./pages/Settings.jsx";
const Catalog = lazy(() => import("./pages/Catalog.jsx"));
const AssignmentDetail = lazy(() => import("./pages/Catalog.jsx").then(m => ({ default: m.AssignmentDetail })));
const AssignmentRunner = lazy(() => import("./pages/student/AssignmentRunner.jsx"));
const Primer = lazy(() => import("./pages/student/Primer.jsx"));
const ResourceHub = lazy(() => import("./pages/ResourceHub.jsx"));
const ResourceReader = lazy(() => import("./pages/ResourceHub.jsx").then(m => ({ default: m.ResourceReader })));
const Assistants = lazy(() => import("./pages/Assistants.jsx"));
const StudyTools = lazy(() => import("./pages/StudyTools.jsx"));
const TaskPreview = lazy(() => import("./pages/parent/TaskPreview.jsx"));
const SchoolPortal = lazy(() => import("./pages/SchoolPortal.jsx"));

const APP_NAVIGATION = [
  { label: "Teaching", items: [
    { to: "/school", label: "School Portal", icon: "home" },
    { to: "/parent/schedule", label: "Schedule", icon: "schedule" },
    { to: "/parent/curriculum", label: "Curriculum", icon: "curriculum" },
    { to: "/parent/grading", label: "Grading", icon: "grading" },
    { to: "/parent/reports", label: "Reports", icon: "reports" },
  ] },
  { label: "Learning", items: [
    { to: "/primer", label: "The Primer", icon: "primer" },
    { to: "/student/today", label: "Today", icon: "today" },
    { to: "/browse", label: "Assignments", icon: "assignments" },
    { to: "/library", label: "Library", icon: "library" },
  ] },
  { label: "Tools", items: [
    { to: "/agents", label: "AI assistants", icon: "agents" },
    { to: "/tools", label: "Study tools", icon: "today" },
  ] },
];

function NavigationIcon({ name }) {
  const paths = {
    home: "m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8",
    schedule: "M5 5h14v16H5zM8 3v4m8-4v4M5 10h14M8 14h2m4 0h2m-8 3h2",
    curriculum: "M12 5C9 3 5 3 3 4v15c3-1 6-1 9 1m0-15c3-2 7-2 9-1v15c-3-1-6-1-9 1V5",
    grading: "M9 4H5v17h14V4h-4M9 3h6v4H9zM8 14l3 3 5-6",
    reports: "M4 3v18h17M8 17v-5m5 5V8m5 9V4",
    today: "M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
    primer: "M4 5.5C4 4.1 5.1 3 6.5 3H12v16H6.5C5.1 19 4 17.9 4 16.5V5.5Zm16 0C20 4.1 18.9 3 17.5 3H12v16h5.5c1.4 0 2.5-1.1 2.5-2.5V5.5Z",
    assignments: "M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h6",
    library: "M4 4h4v16H4zM10 4h4v16h-4zM16 5l3-1 3 15-3 1z",
    agents: "m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z",
    setup: "M12 5v14M5 12h14",
    collapse: "M4 4h16v16H4zM9 4v16m7-12-4 4 4 4",
    workspace: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    switch: "M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4",
    leave: "M9 4H4v16h5m5-12 4 4-4 4m-6-4h13",
    cloud: "M7 18a5 5 0 0 1-1-10 6 6 0 0 1 11-1 5.5 5.5 0 0 1 0 11H7Z",
    settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-2-5h4l1 3 3 1 3 3v4l-3 1-1 3-3 3h-4l-1-3-3-1-3-3v-4l3-1 1-3 3-3Z",
    recovery: "M4 12a8 8 0 1 1 2.4 5.7M4 20v-6h6M12 8v4l3 2",
  };
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

function WorkspaceMenu({ studentView, data, syncStatus, onCloud, onLeave }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname, data.session?.role]);
  useEffect(() => {
    if (!open) return;
    const outside = event => { if (!root.current?.contains(event.target)) setOpen(false); };
    const escape = event => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  const syncLabel = { synced: 'Up to date', syncing: 'Syncing…', offline: 'Offline · saved on device', conflict: 'Cloud changes need review', error: 'Save pending', local: 'Saved on this device', idle: 'Check connection and settings' }[syncStatus] || 'Check connection and settings';
  return <div className="nav-workspace-menu" ref={root} onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button ref={trigger} type="button" className="nav-workspace-trigger" aria-label="Workspace menu"
      aria-expanded={open} aria-controls="workspace-options" onClick={() => setOpen(value => !value)}>
      <NavigationIcon name="workspace" />
      <span className="nav-action-label">Workspace</span>
      <svg className="nav-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    {open && <div className="nav-workspace-panel" id="workspace-options">
      <div className="nav-workspace-heading"><strong>{studentView ? 'Your workspace' : 'Teaching workspace'}</strong><span>{data.settings?.school?.name || 'OpenTutor'}</span></div>
      {!studentView && <button className="nav-workspace-item" type="button" onClick={() => { setOpen(false); onCloud(); }}>
        <NavigationIcon name="cloud" /><span>Cloud sync<small><span className={`nav-status-dot is-${syncStatus}`} />{syncLabel}</small></span>
      </button>}
      {!studentView && (data.settings?.school?.name || data.settings?.school?.joinCode) && <Link className="nav-workspace-item" to="/school"><NavigationIcon name="home" /><span>School portal</span></Link>}
      <Link className="nav-workspace-item" to={studentView ? '/student/settings' : '/settings'}><NavigationIcon name="settings" /><span>{studentView ? 'My settings' : 'Classroom settings'}</span></Link>
      <Link className="nav-workspace-item" to="/recovery"><NavigationIcon name="recovery" /><span>Recovery tools<small>Restore work that did not save</small></span></Link>
      <Link className="nav-workspace-item" to={studentView ? '/auth/login' : '/student-login'}><NavigationIcon name="switch" /><span>{studentView ? 'Educator view' : 'Student view'}</span></Link>
      {data.session && <div className="nav-workspace-divider"><button className="nav-workspace-item" type="button" onClick={() => { setOpen(false); onLeave(); }}><NavigationIcon name="leave" /><span>Leave view</span></button></div>}
    </div>}
  </div>;
}

function PendingWorkRecovery({ edits, tasks, updateText, retry, discard }) {
  const [status, setStatus] = useState('');
  if (!edits.length) return null;
  return <section className="notice storage-error pending-recovery" aria-labelledby="pending-work-title">
    <h2 id="pending-work-title">Preserved work needs a choice</h2>
    <p>Newer classroom data loaded while these edits could not be saved. Keep the latest version or explicitly save your copy over it.</p>
    {edits.map(edit => {
      const task = edit.kind === 'draft' ? tasks.find(item => item.id === edit.taskId) : null;
      const label = edit.kind === 'draft' ? `Task answer · ${task?.title || edit.taskId}` : 'Scratchpad note';
      return <Card as="div" className="page-stack" key={edit.id}>
        <h3>{label}</h3>
        <details><summary>Latest saved version</summary><pre className="document-data mt-3">{edit.latestText || '(No saved text)'}</pre></details>
        <label>Your preserved text<textarea rows="5" value={edit.text} onChange={event => updateText(edit.id, event.target.value)} /></label>
        <div className="button-row">
          <Button variant="primary" onClick={() => setStatus(retry(edit.id) ? 'Your copy is saved.' : 'Could not save yet. Your preserved text is still here.')}>Save my copy over the latest</Button>
          <Button variant="danger" onClick={() => { if (window.confirm('Discard this preserved text and use the latest saved version?')) { discard(edit.id); setStatus('Your preserved copy was discarded.'); } }}>Discard my copy</Button>
        </div>
      </Card>;
    })}
    {status && <p role="status">{status}</p>}
  </section>;
}

function Shell({ children }) {
  const { data, error, dispatchWithPendingGuard, pendingEdits, updatePendingText, retryPendingEdit, discardPendingEdit, remoteSyncStatus, useCloudVersion } = useClassroom();
  const [recoveryError, setRecoveryError] = useState('');
  async function resolveCloudConflict() {
    try {
      const backup = await createClassroomBackup(data);
      downloadFile('opentutor-pending-edits.json', JSON.stringify(backup), 'application/json');
      await useCloudVersion(data);
      setRecoveryError('');
    } catch (err) { setRecoveryError(err.message); }
  }
  const studentView = data.session?.role === "student";
  const activeLearner = data.students?.find(student => student.id === data.activeStudentId) || data.students?.[0];
  const preferences = getPreferences(data, preferenceOwner(data));
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCloudModal, setShowCloudModal] = useState(false);
  const [mobileNavigation, setMobileNavigation] = useState(() => window.matchMedia("(max-width: 1023px)").matches);
  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem("opentutor.sidebar") === "collapsed"; } catch { return false; } });
  const [tutorOpen, setTutorOpen] = useState(() => {
    try {
      return localStorage.getItem("opentutor.ai_tutor_open") === "true";
    } catch {
      return false;
    }
  });

  const toggleTutor = () => {
    setTutorOpen(prev => {
      const next = !prev;
      try {
        localStorage.setItem("opentutor.ai_tutor_open", next ? "true" : "false");
      } catch {}
      return next;
    });
  };

  const menuButton = useRef(null);
  const sidebar = useRef(null);
  const main = useRef(null);
  const restoreMenuFocus = useRef(false);
  const previousFocusKey = useRef(null);
  const location = useLocation();
  const focusKey = routeFocusKey(location);
  const modalNavigationOpen = mobileNavigation && menuOpen;

  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    const update = () => setMobileNavigation(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!mobileNavigation && menuOpen) {
      restoreMenuFocus.current = false;
      setMenuOpen(false);
    }
  }, [mobileNavigation, menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
    const routeChanged = previousFocusKey.current !== null && previousFocusKey.current !== focusKey;
    previousFocusKey.current = focusKey;
    if (routeChanged) {
      restoreMenuFocus.current = false;
      window.requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
    }
  }, [focusKey]);

  useLayoutEffect(() => {
    if (!mobileNavigation || !menuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [mobileNavigation, menuOpen]);

  useEffect(() => {
    if (mobileNavigation && menuOpen) {
      const focusDrawer = () => {
        const drawer = sidebar.current;
        if (!drawer || drawer.inert || window.getComputedStyle(drawer).visibility !== "visible") return;
        const focusable = Array.from(drawer.querySelectorAll('a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])'))
          .find(element => element.getClientRects().length > 0 && window.getComputedStyle(element).visibility === "visible");
        (focusable || drawer).focus({ preventScroll: true });
        if (!drawer.contains(document.activeElement)) drawer.focus({ preventScroll: true });
      };
      let secondFrame = 0;
      const firstFrame = window.requestAnimationFrame(() => {
        secondFrame = window.requestAnimationFrame(focusDrawer);
      });
      const transitionFallback = event => {
        if (event.target === sidebar.current && event.propertyName === "transform") focusDrawer();
      };
      const timeout = window.setTimeout(focusDrawer, 250);
      sidebar.current?.addEventListener("transitionend", transitionFallback);
      return () => {
        window.cancelAnimationFrame(firstFrame);
        if (secondFrame) window.cancelAnimationFrame(secondFrame);
        window.clearTimeout(timeout);
        sidebar.current?.removeEventListener("transitionend", transitionFallback);
      };
    }
    if (restoreMenuFocus.current) {
      restoreMenuFocus.current = false;
      menuButton.current?.focus();
    }
    return undefined;
  }, [mobileNavigation, menuOpen]);

  useEffect(() => {
    const root = main.current;
    if (!root) return undefined;
    document.title = "OpenTutor";
    const updateTitle = () => {
      const title = root.querySelector("h1")?.textContent?.trim();
      if (title) document.title = `${title} · OpenTutor`;
    };
    updateTitle();
    const observer = new MutationObserver(updateTitle);
    observer.observe(root, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    try { localStorage.setItem("opentutor.sidebar", collapsed ? "collapsed" : "expanded"); } catch { /* Layout can still be changed for this session. */ }
  }, [collapsed]);

  function closeMenu(returnFocus = true) {
    restoreMenuFocus.current = returnFocus;
    setMenuOpen(false);
  }

  function handleShellKeyDown(event) {
    if (!modalNavigationOpen) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = Array.from(sidebar.current?.querySelectorAll('a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])') || [])
      .filter(element => element.getClientRects().length > 0);
    if (!focusable.length) {
      event.preventDefault();
      sidebar.current?.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !sidebar.current?.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !sidebar.current?.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  }

  function navigationLink({ to, label, icon }) {
    return (
      <NavLink key={to} to={to} end={to === "/"}
        className={({ isActive }) => `sidebar-link${isActive ? " is-active" : ""}`}
        aria-label={label} title={collapsed ? label : undefined}
        onClick={event => {
          if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          closeMenu(false);
          if (location.pathname === to) {
            window.requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
          }
        }}>
        <NavigationIcon name={icon} />
        <span className="sidebar-label">{label}</span>
        <span className="sidebar-tooltip" aria-hidden="true">{label}</span>
      </NavLink>
    );
  }

  return (
    <div className={`app-shell reader-size-${preferences.readingSize} reader-spacing-${preferences.readingSpacing}${preferences.reduceMotion ? " motion-reduced" : ""}${collapsed ? " sidebar-collapsed" : ""}${menuOpen ? " sidebar-open" : ""}${tutorOpen ? " tutor-open" : ""}`} onKeyDown={handleShellKeyDown}>
      <a href="#app-main" className="app-skip-link" inert={modalNavigationOpen ? true : undefined} aria-hidden={modalNavigationOpen ? true : undefined}
        onClick={e => { e.preventDefault(); document.getElementById("app-main")?.focus(); }}>Skip to content</a>
      <header className="masthead app-header" inert={modalNavigationOpen ? true : undefined}>
        <div className="app-header-brand">
          <button ref={menuButton} type="button" className="app-menu-toggle"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen} aria-controls="app-sidebar"
            onClick={() => setMenuOpen((open) => !open)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d={menuOpen ? "M6 6l12 12M6 18L18 6" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
          <Link to="/" className="app-wordmark" aria-label="OpenTutor home" onClick={() => closeMenu(false)}>
            <span className="app-brand-mark"><img src={`${import.meta.env.BASE_URL}assets/micro/m16-ot-mark.png`} alt="" /></span>
            <span className="app-wordmark-text">OpenTutor</span>
          </Link>
        </div>

        <nav className="app-account-links" aria-label="Workspace access">
          {data.cloudSave && <small aria-live="polite">{{ synced: 'Saved to cloud', syncing: 'Saving…', offline: 'Offline · save pending', conflict: 'Save conflict', error: 'Save pending', idle: 'Checking cloud…' }[remoteSyncStatus]}</small>}
          <WorkspaceMenu studentView={studentView} data={data} syncStatus={remoteSyncStatus}
            onCloud={() => setShowCloudModal(true)}
            onLeave={() => dispatchWithPendingGuard({ type: 'session', session: null }, 'Some work could not be saved. Leave this view and discard its preserved text?')} />
        </nav>
      </header>

      {remoteSyncStatus === 'conflict' && <div className="notice" role="alert">
        Another device saved changes. Your edits are still here.{' '}
        <button type="button" onClick={resolveCloudConflict}>Download my edits and open the cloud version</button>
        {recoveryError && <p>{recoveryError}</p>}
      </div>}
      {modalNavigationOpen && <button type="button" className="sidebar-backdrop" tabIndex={-1} aria-hidden="true" onClick={() => closeMenu()} />}
      <div ref={sidebar} id="app-sidebar" className="app-sidebar" aria-label="App navigation"
        role={modalNavigationOpen ? "dialog" : "complementary"} aria-modal={modalNavigationOpen ? true : undefined}
        aria-labelledby={modalNavigationOpen ? "app-navigation-title" : undefined} tabIndex={modalNavigationOpen ? -1 : undefined}
        inert={mobileNavigation && !menuOpen ? true : undefined} aria-hidden={mobileNavigation && !menuOpen ? true : undefined}>
        <div className="sidebar-drawer-heading">
          <h2 id="app-navigation-title">Navigation</h2>
          <button type="button" className="sidebar-drawer-close" aria-label="Close navigation" onClick={() => closeMenu()}>Close</button>
        </div>
        <nav className="sidebar-navigation" aria-label="Primary">
          <div className="sidebar-home">{navigationLink({ to: "/", label: "Home", icon: "home" })}</div>
          {APP_NAVIGATION.filter(group => !studentView || group.label !== "Teaching").map((group) => (
            <div className="sidebar-group" key={group.label}>
              <h2 className="sidebar-group-label">{group.label}</h2>
              {group.items.map(navigationLink)}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {activeLearner && (
            <div className={`sidebar-learner-card${studentView ? ' is-student' : ''}`}>
              {studentView ? (
                <Link
                  to="/student/settings"
                  className="sidebar-learner-link"
                  aria-label={`${activeLearner.nickname} (${activeLearner.grade === 'K' ? 'Kindergarten' : `Grade ${activeLearner.grade}`}) — My settings`}
                  title={collapsed ? `${activeLearner.nickname} · ${activeLearner.grade === 'K' ? 'Kindergarten' : `Grade ${activeLearner.grade}`}` : undefined}
                  onClick={() => closeMenu(false)}
                >
                  <Avatar value={activeLearner.avatar} className="sidebar-learner-avatar" />
                  <span className="sidebar-learner-meta sidebar-label">
                    <span className="sidebar-learner-name">{activeLearner.nickname}</span>
                    <span className="sidebar-learner-grade">{activeLearner.grade === 'K' ? 'Kindergarten' : `Grade ${activeLearner.grade}`}</span>
                  </span>
                  <span className="sidebar-tooltip" aria-hidden="true">
                    {activeLearner.nickname} · {activeLearner.grade === 'K' ? 'Kindergarten' : `Grade ${activeLearner.grade}`}
                  </span>
                </Link>
              ) : (
                <div className="sidebar-learner-switcher">
                  <button
                    type="button"
                    className="sidebar-learner-avatar-btn"
                    onClick={() => {
                      if (collapsed && !mobileNavigation) setCollapsed(false);
                    }}
                    aria-label={collapsed ? `Switch learner (${activeLearner.nickname})` : `${activeLearner.nickname}`}
                    title={collapsed ? `${activeLearner.nickname} · ${activeLearner.grade === 'K' ? 'Kindergarten' : `Grade ${activeLearner.grade}`}` : undefined}
                  >
                    <Avatar value={activeLearner.avatar} className="sidebar-learner-avatar" />
                    <span className="sidebar-tooltip" aria-hidden="true">
                      {activeLearner.nickname} · {activeLearner.grade === 'K' ? 'Kindergarten' : `Grade ${activeLearner.grade}`}
                    </span>
                  </button>
                  <div className="sidebar-learner-meta sidebar-label">
                    <div className="sidebar-learner-eyebrow">
                      <span className="sidebar-learner-role">
                        {activeLearner.grade === 'K' ? 'Kindergarten' : `Grade ${activeLearner.grade}`}
                      </span>
                    </div>
                    <select
                      className="sidebar-learner-select"
                      aria-label="Active learner"
                      value={data.activeStudentId}
                      onChange={event => dispatchWithPendingGuard({ type: 'select', id: event.target.value }, 'Some work could not be saved. Switch learners and discard its preserved text?')}
                    >
                      {data.students.map(student => <option key={student.id} value={student.id}>{student.nickname}</option>)}
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}
          {navigationLink({ to: studentView ? "/student/settings" : "/settings", label: studentView ? "My settings" : "Classroom settings", icon: "settings" })}
          <button type="button" className="sidebar-collapse-button" onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            <NavigationIcon name="collapse" />
            <span className="sidebar-label">Collapse sidebar</span>
          </button>
        </div>
      </div>

      <div className="app-workspace" inert={modalNavigationOpen ? true : undefined}>
        <main ref={main} id="app-main" tabIndex={-1} className="app-main mx-auto w-full min-w-0 flex-1 px-4 sm:px-6 lg:px-8 py-8">
          {error && <div className="notice storage-error" role="alert">{error} <Link to={studentView ? "/recovery" : "/settings"}>{studentView ? "Open recovery tools" : "Open Settings"}</Link></div>}
          <PendingWorkRecovery edits={pendingEdits.filter(edit => {
            if (edit.kind === 'draft') return !(studentView && location.pathname === `/student/assignments/${edit.taskId}` && data.activeStudentId === edit.studentId && data.tasks.some(task => task.id === edit.taskId));
            const currentOwner = data.activeStudentId || 'educator';
            return !(location.pathname === '/tools' && currentOwner === edit.ownerId);
          }).map(edit => ({
            ...edit,
            latestText: edit.kind === 'draft' ? data.drafts[edit.taskId] ?? data.submissions[edit.taskId]?.text ?? '' : data.notes[edit.ownerId] || '',
          }))} tasks={data.tasks} updateText={updatePendingText} retry={retryPendingEdit} discard={discardPendingEdit} />
          {children}
        </main>
        <footer className="app-footer app-footer-wide px-4 sm:px-6 lg:px-8 py-5 text-xs text-ink/65">
          <div className="footer-inner mx-auto max-w-7xl"><div><strong>OpenTutor</strong><span>A little progress. A bigger world.</span></div></div>
        </footer>
      </div>
      {showCloudModal && <CloudSyncModal onClose={() => setShowCloudModal(false)} />}
      {!tutorOpen && (
        <button
          type="button"
          className="tutor-edge-tab"
          onClick={toggleTutor}
          aria-controls="gemini-tutor-drawer"
          aria-expanded={false}
          aria-label="Open the OpenTutor AI assistant"
          title="Open OpenTutor AI"
        >
          <span className="tutor-edge-tab-icon" aria-hidden="true">✦</span>
          <span className="tutor-edge-tab-label" aria-hidden="true">AI Tutor</span>
        </button>
      )}
      <GeminiTutorSidebar isOpen={tutorOpen} onToggle={toggleTutor} onClose={() => setTutorOpen(false)} />
    </div>
  );
}

class AppErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div className="setup-page panel"><h1>Something interrupted this page.</h1><p>Your saved classroom is still in this browser. Reload to try again.</p><Button variant="primary" className="mt-4" onClick={() => window.location.reload()}>Reload app</Button></div>;
    return this.props.children;
  }
}

class RouteErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  retry = () => this.setState({ failed: false });
  render() {
    if (this.state.failed) {
      return (
        <Card as="section" className="route-error" role="alert">
          <h1>This page ran into a problem.</h1>
          <p>Your classroom is still saved on this device. Try the page again, reload the app, open another section, or open recovery tools.</p>
          <div className="button-row">
            <Button type="button" variant="primary" onClick={this.retry}>Try this page again</Button>
            <Button type="button" variant="secondary" onClick={() => window.location.reload()}>Reload the app</Button>
            <Button variant="secondary" to="/">Go to home</Button>
            <Button variant="secondary" to="/recovery">Open recovery tools</Button>
            <Button variant="ghost" to="/settings">Open Settings</Button>
          </div>
        </Card>
      );
    }
    return this.props.children;
  }
}

function AppRoutes() {
  const { data } = useClassroom();
  const location = useLocation();
  const demo = data.settings?.school?.joinCode === 'DEMO-2026';
  const access = ['/auth/login', '/auth/register', '/student-login', '/recovery'].includes(location.pathname);
  if (!access && !demo) {
    const scope = getCloudScope();
    if (!scope) return <Navigate to={location.pathname.startsWith('/student/') ? '/student-login' : '/auth/login'} replace />;
    if (scope.startsWith('school/') && data.session?.role !== 'student') return <Navigate to="/student-login" replace />;
    if (data.cloudSave?.scope && scope !== data.cloudSave.scope) return <Navigate to={isAuthenticated() ? '/auth/login' : '/student-login'} replace />;
  }
  const educator = page => data.session?.role === 'student' ? <Navigate to="/student/today" replace /> : page;
  return <Shell><RouteErrorBoundary key={location.pathname}><Suspense fallback={<p className="loading-state" role="status">Opening your workspace…</p>}><Routes>
    <Route path="/" element={data.session?.role === 'student' ? <Navigate to="/student/today" replace/> : <Dashboard/>}/>
    <Route path="/auth/login" element={<Access key="educator"/>}/>
    <Route path="/auth/register" element={<Access key="educator"/>}/>
    <Route path="/student-login" element={<Access key="student" studentMode/>}/>
    <Route path="/onboarding" element={educator(<OnboardingWizard/>)}/>
    <Route path="/parent/schedule" element={educator(<Schedule/>)}/>
    <Route path="/parent/tasks/:id" element={educator(<TaskPreview/>)}/>
    <Route path="/parent/curriculum" element={educator(<Catalog key={data.activeStudentId} planning/>)}/>
    <Route path="/parent/grading" element={educator(<Grading key={data.activeStudentId}/>)}/>
    <Route path="/parent/reports" element={educator(<Reports/>)}/>
    <Route path="/school" element={educator(<SchoolPortal/>)}/>
    <Route path="/student/today" element={<Today key={data.activeStudentId}/>}/>
    <Route path="/primer" element={<Primer key={data.activeStudentId}/>}/>
    <Route path="/student/assignments/:id" element={<AssignmentRunner key={location.pathname}/>}/>
    <Route path="/student/resources" element={<Navigate to="/library" replace/>}/>
    <Route path="/browse" element={<Catalog/>}/>
    <Route path="/assignments/:id" element={<AssignmentDetail/>}/>
    <Route path="/library" element={<ResourceHub/>}/>
    <Route path="/document" element={<ResourceReader/>}/>
    <Route path="/agents" element={<Assistants/>}/>
    <Route path="/tools" element={<StudyTools key={data.activeStudentId}/>}/>
    <Route path="/recovery" element={<Settings recoveryOnly/>}/>
    <Route path="/settings" element={<Settings/>}/>
    <Route path="/student/settings" element={data.session?.role === 'student' ? <Settings/> : <Navigate to="/student-login" replace/>}/>
    <Route path="*" element={<EmptyState title="Let’s find your way back." description="This page isn’t part of the classroom. Your work is still here." to="/" action="Back to home"/>}/>
  </Routes></Suspense></RouteErrorBoundary></Shell>;
}
export default function App() {
  return <AppErrorBoundary><ClassroomProvider><HashRouter><AppRoutes/></HashRouter></ClassroomProvider></AppErrorBoundary>;
}
