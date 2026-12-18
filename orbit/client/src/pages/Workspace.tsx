
import Payments from "../components/Payments";
import Newsletter from "../components/Newsletter";
import Insights from "../components/Insights";
import {
  FormEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  Link,
  NavLink,
  useNavigate,
  useParams,
} from "react-router-dom";
import { api, Calendar, OrbitEvent, Person } from "../api";
import { EmptyState, Err, Shell } from "../components/Shell";

const TABS = [
  "events",
  "people",
  "newsletter",
  "payment",
  "insights",
  "settings",
];

const CATEGORIES = [
  "Tech events",
  "Sports",
  "Gaming",
  "Annual fest",
  "AI events",
  "Seminars",
];

// Main Workspace
export default function Workspace() {
  const { id, tab = "events" } = useParams();
  const nav = useNavigate();

  const [cal, setCal] = useState<Calendar | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    setCal(null);
    setErr("");

    api<Calendar>(`/calendars/${id}`)
      .then(setCal)
      .catch((e) => setErr(e.message));
  }, [id]);

  return (
    <Shell bg={tab === "people" ? "purple" : "orange"}>
      <h1 className="text-2xl font-semibold flex items-center gap-3">
        <span
          className="w-6 h-6 rounded-full"
          style={{ background: cal?.color }}
        />
        {cal?.name}
      </h1>

      {/* Workspace navigation */}
      <div className="flex gap-5 text-sm border-b border-line mt-4 pb-2 overflow-x-auto whitespace-nowrap">
        {TABS.map((t) => (
          <NavLink
            key={t}
            to={`/calendars/${id}/${t}`}
            className={() =>
              tab === t
                ? "text-white border-b-2 border-white pb-2 capitalize"
                : "text-mute capitalize"
            }
          >
            {t}
          </NavLink>
        ))}
      </div>

      <Err msg={err} />

      {/* Settings */}
      {tab === "settings" && cal && (
        <Settings
          key={cal._id}
          cal={cal}
          onSave={setCal}
        />
      )}

      {/* Events */}
      {tab === "events" && (
        <EventsTab
          id={id!}
          onCreate={() =>
            nav(`/events/new?calendar=${id}`)
          }
        />
      )}

      {/* People */}
      {tab === "people" && (
        <PeopleTab id={id!} />
      )}

      {/* Insights */}
      {tab === "insights" && cal && (
        <Insights path={`/calendars/${id}`} />
      )}

      {/* Payments */}
      {tab === "payment" && cal && id && (
        <Payments id={id} />
      )}

      {/* Newsletter */}
      {tab === "newsletter" && cal && (
        <Newsletter
          key={cal._id}
          id={cal._id}
        />
      )}

      {!TABS.includes(tab) && (
        <p className="text-mute text-sm mt-10 text-center capitalize">
          {tab} is coming soon.
        </p>
      )}
    </Shell>
  );
}

// Events Tab
function EventsTab({
  id,
  onCreate,
}: {
  id: string;
  onCreate: () => void;
}) {
  const [ev, setEv] = useState<OrbitEvent[] | null>(
    null
  );

  const [err, setErr] = useState("");

  useEffect(() => {
    api<OrbitEvent[]>(`/calendars/${id}/events`)
      .then(setEv)
      .catch((e) => setErr(e.message));
  }, [id]);

  if (ev && !ev.length) {
    return <EmptyState onCreate={onCreate} />;
  }

  return (
    <div className="mt-6 space-y-2">
      <Err msg={err} />

      <button
        className="btn"
        onClick={onCreate}
      >
        + Create Event
      </button>

      {ev?.map((e) => (
        <div
          key={e._id}
          className="card px-4 py-3 text-sm flex justify-between"
        >
          <Link
            className="font-semibold"
            to={`/events/${e._id}/manage`}
          >
            {e.title}
          </Link>

          <span className="text-mute">
            {new Date(e.start).toLocaleDateString()}
          </span>
        </div>
      ))}
    </div>
  );
}

// People Tab
function PeopleTab({ id }: { id: string }) {
  const [people, setPeople] = useState<Person[]>([]);
  const [q, setQ] = useState("");
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(
    () =>
      api<Person[]>(
        `/calendars/${id}/people?search=${encodeURIComponent(q)}`
      ).then(setPeople),
    [id, q]
  );

  useEffect(() => {
    load().catch((e) => setErr(e.message));
  }, [load]);

  const add = async (e: FormEvent) => {
    e.preventDefault();

    try {
      await api(`/calendars/${id}/people`, {
        body: { email },
      });

      setEmail("");
      setErr("");
      await load();
    } catch (x) {
      setErr((x as Error).message);
    }
  };

  const remove = async (memberId: string) => {
    if (!confirm("Remove this member?")) return;

    try {
      await api(
        `/calendars/${id}/people/${memberId}`,
        {
          method: "DELETE",
        }
      );

      setErr("");
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  return (
    <div>
      {/* Memberships */}
      <section className="card border-dashed p-4 mt-6">
        <h2 className="text-sm font-semibold">
          Memberships
        </h2>

        <p className="text-xs text-mute mt-1">
          Offer member-only events and ticket types,
          set up tiers and sell subscriptions.
        </p>
      </section>

      {/* Add people */}
      <div className="flex justify-between items-center flex-wrap gap-3 mt-8 mb-3">
        <h2 className="font-semibold">
          People
        </h2>

        <form
          onSubmit={add}
          className="flex gap-2 w-full sm:w-auto responsive-stack"
        >
          <input
            aria-label="Email to add"
            type="email"
            required
            placeholder="email@example.com"
            className="field !py-1.5 w-full sm:!w-52 text-xs"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

          <button className="btn">
            Add People
          </button>
        </form>
      </div>

      <Err msg={err} />

      {/* Search people */}
      <input
        aria-label="Search people"
        placeholder="Search"
        className="field"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {/* Members list */}
      <div className="mt-4 space-y-2">
        {people.map((p) => (
          <div
            key={p._id}
            className="card flex items-center gap-3 flex-wrap px-3 py-2 text-sm"
          >
            <span className="w-6 h-6 rounded-full bg-neutral-600" />

            <b>{p.user.name}</b>

            <span className="text-xs text-mute">
              {p.user.email}
            </span>

            <span className="ml-auto">
              {new Date(
                p.createdAt
              ).toLocaleDateString()}
            </span>

            <button
              className="btn"
              onClick={() => remove(p._id)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// Updated Calendar Settings
function Settings({
  cal,
  onSave,
}: {
  cal: Calendar;
  onSave: (c: Calendar) => void;
}) {
  const [f, setF] = useState({
    name: cal.name,
    description: cal.description || "",
    cover: cal.cover || "",
    color: cal.color || "#a855f7",
    location: cal.location || "",
    slug: cal.slug || "",
    category: cal.category || "",
  });

  const [err, setErr] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  // Save calendar settings
  const save = async (e: FormEvent) => {
    e.preventDefault();

    setSaved(false);
    setErr("");
    setSaving(true);

    try {
      // Do not submit an empty slug.
      const { slug, ...fields } = f;

      const body = {
        ...fields,
        name: f.name.trim(),
        category: f.category.trim(),

        // Include slug only when it is not empty.
        ...(slug.trim()
          ? { slug: slug.trim() }
          : {}),
      };

      const updated = await api<Calendar>(
        `/calendars/${cal._id}`,
        {
          method: "PATCH",
          body,
        }
      );

      onSave(updated);

      setF({
        name: updated.name,
        description: updated.description || "",
        cover: updated.cover || "",
        color: updated.color || "#a855f7",
        location: updated.location || "",
        slug: updated.slug || "",
        category: updated.category || "",
      });

      setSaved(true);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="card p-4 mt-6 max-w-xl space-y-4"
      onSubmit={save}
    >
      <h2 className="font-semibold text-lg">
        Calendar settings
      </h2>

      {/* Calendar fields */}
      {(Object.keys(f) as (keyof typeof f)[]).map(
        (k) => (
          <label
            key={k}
            className="block capitalize text-sm"
          >
            {k}

            {/* Category dropdown */}
            {k === "category" ? (
              <select
                className="field mt-1"
                value={f.category}
                onChange={(e) => {
                  setSaved(false);

                  setF({
                    ...f,
                    category: e.target.value,
                  });
                }}
              >
                <option value="">
                  Select category
                </option>

                {/* Preserve existing custom categories */}
                {f.category &&
                  !CATEGORIES.includes(f.category) && (
                    <option value={f.category}>
                      {f.category}
                    </option>
                  )}

                {CATEGORIES.map((category) => (
                  <option
                    key={category}
                    value={category}
                  >
                    {category}
                  </option>
                ))}
              </select>
            ) : (
              <input
                className="field mt-1"
                required={k === "name"}
                type={
                  k === "color"
                    ? "color"
                    : "text"
                }
                value={f[k]}
                onChange={(e) => {
                  setSaved(false);

                  setF({
                    ...f,
                    [k]: e.target.value,
                  });
                }}
              />
            )}

            {k === "slug" && (
              <p className="text-xs text-mute mt-1 normal-case">
                Optional unique calendar identifier.
                Leave blank if not needed.
              </p>
            )}

            {k === "category" && (
              <p className="text-xs text-mute mt-1 normal-case">
                Select a category to make your events
                easier to discover.
              </p>
            )}
          </label>
        )
      )}

      {/* Error message */}
      <Err msg={err} />

      {/* Success message */}
      {saved && (
        <p className="text-sm mt-2 text-green-400">
          Settings saved successfully.
        </p>
      )}

      {/* Save button */}
      <button
        type="submit"
        className="btn mt-4"
        disabled={saving}
      >
        {saving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
