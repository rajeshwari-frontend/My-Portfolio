import { useState, useRef } from "react";
import { type Section, type Entry, labels } from "@/features/portfolio/data";
import { Editor } from "@/components/ui/Editor";
import { Empty } from "@/components/ui/Empty";
export function Records({
  section,
  entries,
  commit,
}: {
  section: Section;
  entries: Entry[];
  commit: (entry?: Entry, id?: string) => Promise<boolean>;
}) {
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState("");
  const [unread, setUnread] = useState(false);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Entry>();
  const [remove, setRemove] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const inbox = section === "messages";
  const filtered = entries.filter(
    (row) =>
      (!unread || row.read === "No") &&
      Object.values(row).join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  const current = Math.min(
    page,
    Math.max(0, Math.ceil(filtered.length / 6) - 1),
  );
  function open(row?: Entry, deleting = false) {
    setError("");
    setRevision((v) => v + 1);
    setSelected(row);
    setRemove(deleting);
    dialog.current?.showModal();
  }
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function upsert(row?: Entry) {
    setBusy(true);
    try {
      if (!(await commit(row, selected?.id))) return false;
      dialog.current?.close();
      setSearch("");
      setPage(0);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <input
          aria-label="Search"
          placeholder="Search…"
          className="max-w-xs"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
        />
        {inbox ? (
          <button
            className="btn"
            aria-pressed={unread}
            onClick={() => {
              setUnread(!unread);
              setPage(0);
            }}
          >
            {unread ? "Show all" : "Unread only"}
          </button>
        ) : (
          <button className="btn primary" onClick={() => open()}>
            + Add {section === "experience" ? section : section.slice(0, -1)}
          </button>
        )}
      </div>
      {filtered.length ? (
        <div className="overflow-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th>{labels[section]}</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(current * 6, current * 6 + 6).map((e) => (
                <tr key={e.id}>
                  <td>
                    <strong>{e.subject || e.title || e.name}</strong>
                    <div className="text-muted">
                      {e.company || e.category || e.email || e.technologies}
                    </div>
                    {(e.featured === "Yes" || e.read === "No") && (
                      <span className="badge">
                        {inbox ? "Unread" : "Featured"}
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-4">
                      <button onClick={() => open(e)}>
                        {inbox ? "View" : "Edit"}
                      </button>
                      <button
                        className="text-error"
                        onClick={() => open(e, true)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length > 6 && (
            <div className="mt-6 flex gap-4">
              <button disabled={!current} onClick={() => setPage(current - 1)}>
                Previous
              </button>
              {current + 1} / {Math.ceil(filtered.length / 6)}
              <button
                disabled={(current + 1) * 6 >= filtered.length}
                onClick={() => setPage(current + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      ) : (
        <Empty>
          {entries.length
            ? "No matching records."
            : "No " + labels[section].toLowerCase() + " yet."}
        </Empty>
      )}
      <dialog
        ref={dialog}
        className="panel m-auto max-h-[90dvh] w-[min(92vw,40rem)] text-ink backdrop:bg-canvas/80"
        aria-labelledby="modal-title"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClose={() => setSelected(undefined)}
      >
        <h2 id="modal-title" className="mb-5 text-xl font-semibold">
          {remove ? "Delete this record?" : labels[section]}
        </h2>
        {error && (
          <p role="alert" className="text-error">
            {error}
          </p>
        )}
        {remove ? (
          <button
            className="btn text-error"
            disabled={busy}
            onClick={() => upsert()}
          >
            Confirm deletion
          </button>
        ) : inbox ? (
          selected && (
            <div className="space-y-4">
              <h3>{selected.subject}</h3>
              <p>
                {selected.name} · {selected.email} · {selected.date}
              </p>
              <p className="whitespace-pre-wrap">{selected.message}</p>
              <button
                disabled={busy}
                className="btn"
                onClick={() =>
                  upsert({ read: selected.read === "Yes" ? "No" : "Yes" })
                }
              >
                Mark as {selected.read === "Yes" ? "unread" : "read"}
              </button>
            </div>
          )
        ) : (
          <Editor
            key={revision}
            section={section}
            entry={selected}
            onSave={upsert}
          />
        )}
        <button
          className="mt-5 block text-muted"
          disabled={busy}
          onClick={() => dialog.current?.close()}
        >
          Close
        </button>
      </dialog>
    </>
  );
}
