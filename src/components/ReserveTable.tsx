import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { LoungeModel } from "./lounge/LoungeModel";
import "./reserve.css";
import { RsvpForm } from "./RsvpForm";
import { eventPromotion } from "../data/hosts";
import { TABLE_SECTIONS as sections } from "../data/tables";

const DESKTOP_PANEL = "(min-width: 901px)";

function useDesktopPanel() {
  const [desktop, setDesktop] = useState(
    () => window.matchMedia(DESKTOP_PANEL).matches,
  );
  useEffect(() => {
    const media = window.matchMedia(DESKTOP_PANEL);
    const sync = () => setDesktop(media.matches);
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  return desktop;
}

function formatTables(tables: number[]) {
  if (tables.length === 1) return `Table ${tables[0]}`;
  return `Tables ${tables[0]}–${tables[tables.length - 1]}`;
}

export function ReserveTable() {
  const desktop = useDesktopPanel();
  const [selected, setSelected] = useState<number | null>(() => {
    const section = Number(
      new URLSearchParams(window.location.search).get("section"),
    );
    return sections.some((item) => item.id === section) ? section : null;
  });
  const sheet = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLDivElement>(null);
  const section = sections.find((s) => s.id === selected);

  useEffect(() => {
    if (desktop) {
      sheet.current?.close();
      return;
    }
    if (selected && sheet.current && !sheet.current.open) {
      sheet.current.showModal();
    }
  }, [desktop, selected]);

  function select(id: number) {
    flushSync(() => setSelected(id));
    if (!desktop && !sheet.current?.open) sheet.current?.showModal();
    if (!desktop) {
      form.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "nearest",
      });
    }
  }

  const panel = (
    <aside className="reservation-panel">
      {!desktop && (
        <button
          type="button"
          className="close-table-sheet"
          aria-label="Close section details"
          onClick={() => sheet.current?.close()}
        >
          ✕
        </button>
      )}
      <p className="section-label">0808 LOUNGE / SECTIONS</p>
      <h1 id="table-sheet-title">
        Reserve a
        <br />
        <em>section.</em>
      </h1>
      <p className="reserve-event">
        {eventPromotion.dateLabel}
        <span>{eventPromotion.venue}</span>
        <span>8PM–2AM</span>
      </p>
      <p className="reserve-help">
        Tap a table in the room, or pick a section below.
      </p>
      <div className="section-grid" role="group" aria-label="Lounge sections">
        {sections.map((s) => (
          <button
            type="button"
            className="section-tile"
            key={s.id}
            aria-label={`Choose section ${s.id}, ${s.side} side, ${formatTables(s.tables)}`}
            aria-pressed={selected === s.id}
            onClick={() => select(s.id)}
          >
            <span className="section-tile-id">
              {String(s.id).padStart(2, "0")}
            </span>
            <span className="section-tile-side">{s.side} side</span>
            <span className="section-tile-tables">{formatTables(s.tables)}</span>
          </button>
        ))}
      </div>
      <div className="selection-summary" aria-live="polite">
        <small>YOUR SECTION</small>
        <strong>
          {selected ? `Section ${selected}` : "Pick your spot"}
        </strong>
        <span>
          {section
            ? `${section.side} side · ${formatTables(section.tables)}`
            : "9 sections. Find your favourite."}
        </span>
      </div>
      <p className="booking-note">Sections are subject to availability.</p>
      {selected ? (
        <div ref={form}>
          <RsvpForm section={selected} />
        </div>
      ) : (
        <p className="reserve-help">
          Choose a section to confirm your reservation.
        </p>
      )}
    </aside>
  );

  return (
    <main className="reserve-page">
      <header className="reserve-nav">
        <a className="wordmark" href="/" aria-label="Solace home">
          SOLACE
        </a>
        <p className="reserve-nav-meta">
          {eventPromotion.dateLabel}
          <span>{eventPromotion.venue}</span>
        </p>
        <div className="reserve-nav-actions">
          <a href="/">← Back to Solace</a>
          {!desktop && (
            <button
              className="open-table-sheet"
              type="button"
              aria-haspopup="dialog"
              onClick={() => sheet.current?.showModal()}
            >
              {selected ? `Section ${selected} ↗` : "Choose a section ↗"}
            </button>
          )}
        </div>
      </header>
      <div className="reserve-layout">
        <section
          className="room-panel"
          aria-label="0808 Lounge section selection"
        >
          <LoungeModel selected={selected} onSelect={select} />
        </section>
        {desktop ? (
          <div className="table-sheet table-sheet-docked">{panel}</div>
        ) : (
          <dialog
            ref={sheet}
            className="table-sheet"
            aria-labelledby="table-sheet-title"
            onClick={(event) => {
              if (event.target === event.currentTarget) sheet.current?.close();
            }}
          >
            {panel}
          </dialog>
        )}
      </div>
    </main>
  );
}
