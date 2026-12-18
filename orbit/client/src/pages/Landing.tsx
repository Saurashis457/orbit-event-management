import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function Landing() {
  const nav = useNavigate(); const { user } = useAuth();
  return (
    <div className="min-h-screen bg-ink bg-no-repeat px-4 sm:px-6 md:px-16 py-5 sm:py-7 [background-image:radial-gradient(60%_60%_at_0_100%,#0b3bd6dd,transparent),radial-gradient(50%_50%_at_100%_0,#5a1a8acc,transparent)]">
      <div className="text-right text-sm">{user && <Link to="/events" className="mr-5">Dashboard</Link>}<Link to="/login">login</Link></div>
      <div className="grid md:grid-cols-2 items-center gap-8 md:gap-10 mt-8 sm:mt-10 max-w-6xl mx-auto">
        <div>
          <p className="text-2xl font-semibold text-neutral-300">Orbit</p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight my-3">Delightful events<br />
            <span className="bg-gradient-to-r from-orange-500 via-violet-600 to-blue-600 bg-clip-text text-transparent">starts here</span></h1>
          <p className="text-mute text-sm max-w-xs">Set up an event page, invite friends and sell tickets. Host a memorable event today.</p>
          <button className="btn !bg-blue-700 mt-5" onClick={() => nav(user ? "/events/new" : "/signup")}>Create your first event</button>
        </div>
        <img src="/images/landing-crowd.jpg" alt="Crowd at a live event" className="aspect-square rounded-full object-cover max-w-md justify-self-center w-full" />
      </div>
    </div>
  );
}
