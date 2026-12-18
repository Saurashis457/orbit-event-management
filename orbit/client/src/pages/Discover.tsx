
import NewsletterSubscription from "../components/NewsletterSubscription";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, Calendar, OrbitEvent } from "../api";
import { Shell } from "../components/Shell";

export default function Discover() {
  const [cats, setCats] = useState<
    { name: string; color: string }[]
  >([]);

  const [cals, setCals] = useState<Calendar[]>([]);
  const [cat, setCat] = useState("");
  const [events, setEvents] = useState<OrbitEvent[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch categories
  useEffect(() => {
    api<{ name: string; color: string }[]>(
      "/discover/categories"
    )
      .then(setCats)
      .catch((e) => setError(e.message));
  }, []);

  // Fetch featured calendars
  useEffect(() => {
    api<Calendar[]>(
      "/discover/calendars" +
        (cat ? `?category=${encodeURIComponent(cat)}` : "")
    )
      .then(setCals)
      .catch((e) => setError(e.message));
  }, [cat]);

  // Fetch all public events
  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");

    const timer = setTimeout(() => {
      const params = new URLSearchParams({
        search,
        category: cat,
      });

      api<OrbitEvent[]>("/discover/events?" + params, {
        auth: false,
      })
        .then((data) => {
          if (active) {
            setEvents(data);
          }
        })
        .catch((e) => {
          if (active) {
            setEvents([]);
            setError(e.message);
          }
        })
        .finally(() => {
          if (active) {
            setLoading(false);
          }
        });
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, cat]);

  // Follow calendar
  const follow = (id: string) =>
    api(`/calendars/${id}/follow`, {
      method: "POST",
      body: {},
    }).catch(() => {
      alert("Unable to follow calendar. Please sign in and try again.");
    });

  return (
    <Shell bg="orange">
      {/* Page heading */}
      <h1 className="text-3xl font-semibold">
        Discover Events
      </h1>

      <p className="text-xs text-mute mt-2 mb-6">
        Explore upcoming and previous events, browse by
        category, or discover community calendars.
      </p>

      {/* Categories */}
      <h2 className="text-sm font-semibold mb-3">
        Browse by Category
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {cats.map((c) => (
          <button
            key={c.name}
            onClick={() =>
              setCat(cat === c.name ? "" : c.name)
            }
            aria-pressed={cat === c.name}
            className={`card text-left text-xs px-4 py-3 ${
              cat === c.name ? "border-white" : ""
            }`}
          >
            <span
              className="inline-block w-3.5 h-3.5 rounded mr-2 align-[-2px]"
              style={{ background: c.color }}
            />

            {c.name}
          </button>
        ))}
      </div>

      {/* All Events */}
      <h2 className="text-sm font-semibold mt-8 mb-3">
        All Events
      </h2>

      {/* Search */}
      <input
        className="field mb-4"
        aria-label="Search events"
        placeholder="Search events or locations"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Event listing */}
      {error ? (
        <p role="alert" className="text-red-400 text-sm">
          {error}
        </p>
      ) : loading ? (
        <p className="text-mute text-sm">
          Loading events…
        </p>
      ) : !events.length ? (
        <p className="text-mute text-sm">
          No public events found.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((event) => {
            const now = Date.now();
            const start = new Date(event.start).getTime();
            const end = event.end
              ? new Date(event.end).getTime()
              : start;

            const isPast = end < now;
            const isOngoing = start <= now && end >= now;

            return (
              <Link
                key={event._id}
                to={`/discover/events/${event._id}`}
                className="card overflow-hidden block"
              >
                {/* Event cover */}
                <div className="relative">
                  <img
                    src={
                      event.image ||
                      "/images/event-cover.jpg"
                    }
                    onError={(e) => {
                      if (
                        !e.currentTarget.src.endsWith(
                          "/images/event-cover.jpg"
                        )
                      ) {
                        e.currentTarget.src =
                          "/images/event-cover.jpg";
                      }
                    }}
                    alt={event.title}
                    className="w-full aspect-video object-cover"
                  />

                  {/* Event status */}
                  <span
                    className={`absolute top-3 right-3 px-2 py-1 rounded-md text-[10px] font-medium ${
                      isPast
                        ? "bg-black/70 text-gray-300"
                        : isOngoing
                        ? "bg-blue-600 text-white"
                        : "bg-green-600 text-white"
                    }`}
                  >
                    {isPast
                      ? "Past Event"
                      : isOngoing
                      ? "Ongoing"
                      : "Upcoming"}
                  </span>
                </div>

                {/* Event information */}
                <div className="p-4 break-words">
                  <p className="text-xs text-mute">
                    {new Date(
                      event.start
                    ).toLocaleString()}
                  </p>

                  <h3 className="font-semibold mt-1">
                    {event.title}
                  </h3>

                  <p className="text-xs text-mute mt-2">
                    {event.location ||
                      "Location to be announced"}
                  </p>

                  <p className="text-sm mt-2">
                    {event.price
                      ? `₹${event.price}`
                      : "Free"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Featured Calendars */}
      <h2 className="text-sm font-semibold mt-8 mb-3">
        Featured Calendars
      </h2>

      <div className="grid sm:grid-cols-3 gap-4">
        {cals.map((c) => (
          <div
            key={c._id}
            className="card h-28 p-3 flex flex-col justify-between"
          >
            <b className="text-sm">
              {c.name}
            </b>

            <NewsletterSubscription id={c._id} />

            <button
              className="btn self-end !py-1 !px-3 !text-[10px]"
              onClick={() => follow(c._id)}
            >
              Follow
            </button>
          </div>
        ))}
      </div>
    </Shell>
  );
}
