import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./index.css";
import { AuthProvider, Protected } from "./auth";
import Landing from "./pages/Landing";
import AuthPage from "./pages/AuthPage";
import Events from "./pages/Events";
import CreateEvent from "./pages/CreateEvent";
import Calendars from "./pages/Calendars";
import CreateCalendar from "./pages/CreateCalendar";
import DiscoverEvent from "./pages/DiscoverEvent";
import Discover from "./pages/Discover";
import Workspace from "./pages/Workspace";
import Registrations from "./pages/Registrations";
import Attendees from "./pages/Attendees";
import ManageEvent from "./pages/ManageEvent";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode><AuthProvider><BrowserRouter><Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/signup" element={<AuthPage mode="signup" />} />
    <Route path="/discover" element={<Discover />} />
    <Route path="/discover/events/:id" element={<DiscoverEvent />} />
    <Route path="/events" element={<Protected><Events /></Protected>} />
    <Route path="/events/new" element={<Protected><CreateEvent /></Protected>} />
    <Route path="/registrations" element={<Protected><Registrations /></Protected>} />
    <Route path="/events/:id/attendees" element={<Protected><Attendees /></Protected>} />
    <Route path="/events/:id/manage" element={<Protected><ManageEvent /></Protected>} />
    <Route path="/calendars" element={<Protected><Calendars /></Protected>} />
    <Route path="/calendars/new" element={<Protected><CreateCalendar /></Protected>} />
    <Route path="/calendars/:id/:tab?" element={<Protected><Workspace /></Protected>} />
  </Routes></BrowserRouter></AuthProvider></React.StrictMode>
);
