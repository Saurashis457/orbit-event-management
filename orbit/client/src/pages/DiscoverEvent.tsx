
import NewsletterSubscription from "../components/NewsletterSubscription";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, OrbitEvent, Registration } from "../api";
import { useAuth } from "../auth";
import { Shell } from "../components/Shell";

export default function DiscoverEvent() {
  const { id } = useParams();
  const { user, loading } = useAuth();

  const [registration, setRegistration] =
    useState<Registration | null>(null);

  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  const [event, setEvent] =
    useState<OrbitEvent | null>(null);

  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());

  // Keep event status updated automatically.
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Load user's registration.
  useEffect(() => {
    let active = true;

    setRegistration(null);
    setReady(false);
    setMessage("");

    if (user) {
      api<Registration[]>("/registrations/me")
        .then((rows) => {
          if (active) {
            setRegistration(
              rows.find((r) => r.event?._id === id) ||
                null
            );

            setReady(true);
          }
        })
        .catch((e) => {
          if (active) setMessage(e.message);
        });
    }

    return () => {
      active = false;
    };
  }, [user, id]);

  // Load public event details.
  useEffect(() => {
    let active = true;

    setEvent(null);
    setError("");

    api<OrbitEvent>(`/discover/events/${id}`, {
      auth: false,
    })
      .then((data) => {
        if (active) setEvent(data);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });

    return () => {
      active = false;
    };
  }, [id]);

  // Determine event status.
  const startTime = event
    ? new Date(event.start).getTime()
    : 0;

  const endTime = event?.end
    ? new Date(event.end).getTime()
    : startTime;

  const isCompleted =
    !!event && now >= endTime && now >= startTime;

  const isOngoing =
    !!event && now >= startTime && now < endTime;

  const isUpcoming =
    !!event && now < startTime;

  const registrationClosed =
    !!event && now >= startTime;

  // Register for an upcoming event.
  async function register() {
    if (!event || !user || !ready || busy) return;

    if (Date.now() >= new Date(event.start).getTime()) {
      setNow(Date.now());
      setMessage("Registration for this event is closed.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      await api(`/registrations/${id}/register`, {
        method: "POST",
      });

      const rows = await api<Registration[]>(
        "/registrations/me"
      );

      setRegistration(
        rows.find((r) => r.event?._id === id) || null
      );
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell bg="orange">
      <Link
        to="/discover"
        className="text-sm text-mute"
      >
        ← Back to Discover
      </Link>

      {error ? (
        <p
          role="alert"
          className="mt-6 text-red-400"
        >
          {error}
        </p>
      ) : !event ? (
        <p className="mt-6">Loading event…</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] gap-6 mt-6 max-w-4xl">

          {/* Event cover */}
          <img
            src={
              event.image || "/images/event-cover.jpg"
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
            alt={`${event.title} cover`}
            className="w-full aspect-square object-cover rounded-2xl"
          />

          <div className="min-w-0 break-words">

            {/* Calendar and category */}
            <p className="text-sm text-mute">
              {event.calendar?.name}
              {event.calendar?.category &&
                ` · ${event.calendar.category}`}
            </p>

            {/* Event title */}
            <h1 className="text-3xl font-semibold my-3">
              {event.title}
            </h1>

            {/* Event status */}
            <div className="mb-4">
              {isUpcoming && (
                <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-400">
                  Upcoming
                </span>
              )}

              {isOngoing && (
                <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/10 text-yellow-400">
                  Ongoing
                </span>
              )}

              {isCompleted && (
                <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-neutral-500/20 text-neutral-300">
                  Completed
                </span>
              )}
            </div>

            {/* Event information */}
            <div className="card p-4 space-y-3 text-sm">
              <p>
                Starts:{" "}
                {new Date(event.start).toLocaleString()}
              </p>

              {event.end && (
                <p>
                  Ends:{" "}
                  {new Date(event.end).toLocaleString()}
                </p>
              )}

              <p>
                Location:{" "}
                {event.location || "To be announced"}
              </p>

              <p>
                Ticket:{" "}
                {event.price
                  ? `₹${event.price}`
                  : "Free"}
              </p>

              <p>
                Capacity:{" "}
                {event.capacity ?? "Unlimited"}
              </p>

              {event.requiresApproval && (
                <p>Approval required</p>
              )}
            </div>

            {/* Registration section */}
            <div className="card p-4 mt-4 space-y-3">

              <h2 className="font-semibold">
                Registration
              </h2>

              {registrationClosed && (
                <div className="space-y-3">
                  <p className="text-sm font-medium">
                    Registration closed
                  </p>

                  <p className="text-sm text-mute">
                    {isCompleted
                      ? "This event has already ended."
                      : "This event has already started. New registrations are closed."}
                  </p>

                  <button
                    type="button"
                    className="btn w-full opacity-50 cursor-not-allowed"
                    disabled
                  >
                    {isCompleted
                      ? "Event Ended"
                      : "Event in Progress"}
                  </button>
                </div>
              )}

              {loading ? (
                <p className="text-sm text-mute">
                  Checking session…
                </p>
              ) : registration ? (
                <>
                  <p className="text-sm">
                    Registration:{" "}
                    <span className="capitalize">
                      {registration.status}
                    </span>
                  </p>

                  <Link
                    to="/registrations"
                    className="btn inline-block"
                  >
                    My registrations
                  </Link>
                </>
              ) : registrationClosed ? null : !user ? (
                <Link
                  className="btn inline-block"
                  to="/login"
                >
                  Sign in to register
                </Link>
              ) : event.price ? (
                <p className="text-sm text-mute">
                  Paid checkout is currently unavailable.
                </p>
              ) : (
                <button
                  type="button"
                  className="btn w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={
                    busy ||
                    !ready ||
                    registrationClosed
                  }
                  onClick={register}
                >
                  {busy
                    ? "Registering…"
                    : !ready
                    ? "Checking registration…"
                    : "Register for event"}
                </button>
              )}

              {message && (
                <p
                  role="alert"
                  className="text-sm text-red-300"
                >
                  {message}
                </p>
              )}
            </div>

            {/* Newsletter */}
            {event.calendar?._id && (
              <NewsletterSubscription
                id={event.calendar._id}
              />
            )}

            {/* Event description */}
            <h2 className="font-semibold mt-6 mb-2">
              About this event
            </h2>

            <p className="text-sm whitespace-pre-wrap">
              {event.description ||
                "No description provided."}
            </p>
          </div>
        </div>
      )}
    </Shell>
  );
}
