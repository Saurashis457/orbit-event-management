import { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

const bgs = { purple: "bg-purple", blue: "bg-blue", orange: "bg-orange" };
const link = ({ isActive }: { isActive: boolean }) => (isActive ? "text-white font-semibold" : "text-mute hover:text-white");

export function Shell({ bg = "purple", children }: { bg?: keyof typeof bgs; children: ReactNode }) {
  const { logout } = useAuth(); const go = useNavigate();
  return (
    <div className={`min-h-screen ${bgs[bg]} bg-ink bg-no-repeat px-6 md:px-12 py-7`}>
      <nav className="shell-nav flex items-center gap-5 text-sm min-w-0">
        <NavLink to="/" className="text-lg font-semibold mr-3">Orbit</NavLink>
        <NavLink to="/events" className={link}>Events</NavLink>
        <NavLink to="/calendars" className={link}>Calendars</NavLink>
        <NavLink to="/discover" className={link}>Discover</NavLink>
        <NavLink to="/registrations" className={link}>My Tickets</NavLink>
        <button onClick={() => { logout(); go("/login"); }} className="ml-auto text-mute hover:text-white text-xs">Sign out</button>
      </nav>
      <main className="shell-main w-full max-w-5xl mx-auto mt-8">{children}</main>
    </div>
  );
}

export function EmptyState({ onCreate, label = "Create Event" }: { onCreate: () => void; label?: string }) {
  return (
    <div className="text-center pt-16">
      <div className="relative w-28 h-28 mx-auto mb-5">
        <i className="absolute left-0 top-3 w-20 h-3 rounded-lg bg-gradient-to-b from-neutral-500 to-neutral-800" />
        <i className="absolute left-0 top-10 w-24 h-16 rounded-xl bg-gradient-to-b from-neutral-500 to-neutral-800" />
        <span className="absolute right-0 top-0 w-12 h-12 rounded-xl bg-neutral-700 text-3xl font-bold leading-[3rem]">0</span>
      </div>
      <h2 className="text-xl font-semibold mb-2">no upcoming events</h2>
      <p className="text-mute text-sm mb-4">You have no upcoming events. Why not host one?</p>
      <button className="btn" onClick={onCreate}>+ {label}</button>
    </div>
  );
}

export const Err = ({ msg }: { msg: string }) => (msg ? <p role="alert" className="text-sm text-red-300 mt-3">{msg}</p> : null);
