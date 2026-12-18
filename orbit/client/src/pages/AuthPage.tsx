import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { Err } from "../components/Shell";

export default function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const { authenticate } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "" }); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const signup = mode === "signup";
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (signup && f.password !== f.confirm) return setErr("Passwords don’t match.");
    setErr(""); setBusy(true);
    try { await authenticate(mode, signup ? { name: f.name.trim(), email: f.email.trim(), password: f.password } : { email: f.email.trim(), password: f.password }); nav("/events"); } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  const input = (k: "name" | "email" | "password" | "confirm", label: string, type: string) => (
    <>
      <label htmlFor={k} className="!text-white font-semibold">{label}</label>
      <input id={k} type={type} required value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })}
        autoComplete={k === "email" ? "email" : k === "password" ? (signup ? "new-password" : "current-password") : "name"} minLength={k === "password" && signup ? 8 : undefined} placeholder={`Enter your ${label}`} className="field !bg-white/20 !border-white/30 placeholder:!text-orange-100" />
    </>
  );
  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-ink">
      <div className="relative hidden md:flex items-end p-8 overflow-hidden bg-blue-950">
        <img src="/images/pexels-antonbru-954623.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <p className="absolute top-5 left-7 text-neutral-400 font-semibold">Orbit</p>
        <h1 className="relative text-7xl font-extrabold leading-[.95]">
          <span className="bg-gradient-to-r from-red-600 to-pink-500 bg-clip-text text-transparent pb-1 inline-block">Discover</span><br />Host<br />Create
        </h1>
      </div>
      <div className="flex items-center justify-center min-h-screen md:min-h-0 p-4 sm:p-6 bg-purple">
        <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-ember p-5 sm:p-7">
          <h2 className="text-center font-semibold">{signup ? "Create your account" : "Welcome back"}</h2>
          <p className="text-center text-xs mb-2">Enter your Email and Password</p>
          {signup && input("name", "Name", "text")}
          {input("email", "Email", "email")}{input("password", "Password", "password")}
          {signup && input("confirm", "Confirm Password", "password")}
          <Err msg={err} />
          <button disabled={busy} className="btn-ember !bg-none !bg-red-800 mt-5 disabled:opacity-60">{busy ? "Please wait…" : signup ? "Sign Up" : "Sign In"}</button>
          <p className="text-center text-xs font-bold mt-6">
            {signup ? "Already have an account?" : "Don’t have an account?"}{" "}
            <Link className="underline" to={signup ? "/login" : "/signup"}>{signup ? "Sign In" : "Sign Up"}</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
