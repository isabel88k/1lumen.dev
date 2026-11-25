import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react";
import SeoHead from "../components/SeoHead";
import { isSupabaseConfigured, supabase } from "../supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage(
        "Supabase aún no está conectado. Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en tu archivo .env o en Cloudflare Pages."
      );
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setErrorMessage(error.message || "Credenciales incorrectas.");
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profileError || profile?.role !== "admin") {
        setErrorMessage("Tu usuario no tiene permisos de administrador (role = 'admin' en public.profiles).");
        await supabase.auth.signOut();
        setLoading(false);
        return;
      }

      navigate("/dashboard");
    } catch (err) {
      setErrorMessage(err?.message || "No se pudo iniciar sesión.");
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#141517] px-4 py-12 text-lumen-snow">
      <SeoHead title="Acceso Admin | Lumen" description="Panel de administración de Lumen." noindex />

      <div className="w-full max-w-md space-y-5">
        <Link
          to="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-lumen-snow/80 underline-offset-4 hover:text-lumen-lime hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-lime"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Volver al sitio
        </Link>

        <div className="rounded-3xl border border-white/15 bg-[#1B1E22] p-7 shadow-2xl sm:p-8">
          <div className="text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#141517] ring-1 ring-lumen-lime/40">
              <img
                src="/lumen-star.png"
                alt=""
                width="26"
                height="26"
                className="size-6 object-contain invert"
              />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-lumen-lime">
              Panel de Lumen
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-white">
              Iniciar sesión
            </h1>
            <p className="mt-1.5 text-sm text-lumen-snow/75">
              Administra proyectos y videos por apartado
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div
              role="status"
              className="mt-6 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-xs leading-relaxed text-amber-100"
            >
              <p className="font-bold text-amber-300">Supabase todavía no está conectado</p>
              <p className="mt-1">
                Agrega <code className="font-mono">VITE_SUPABASE_URL</code> y{" "}
                <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> en <code className="font-mono">.env</code>{" "}
                (y en Cloudflare Pages), ejecuta <code className="font-mono">supabase/schema.sql</code> y reinicia el servidor.
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-xs font-semibold uppercase tracking-wider text-lumen-snow/85">
                Correo electrónico
              </label>
              <div className="flex min-h-12 items-center rounded-xl border border-white/25 bg-[#141517] transition-colors focus-within:border-lumen-lime">
                <Mail aria-hidden="true" className="ml-3.5 size-4 shrink-0 text-lumen-snow/60" />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  placeholder="hola@1lumen.dev"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="w-full bg-transparent px-3 py-3 text-base text-white placeholder:text-lumen-snow/45 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-semibold uppercase tracking-wider text-lumen-snow/85">
                Contraseña
              </label>
              <div className="flex min-h-12 items-center rounded-xl border border-white/25 bg-[#141517] transition-colors focus-within:border-lumen-lime">
                <Lock aria-hidden="true" className="ml-3.5 size-4 shrink-0 text-lumen-snow/60" />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className="w-full bg-transparent px-3 py-3 text-base text-white placeholder:text-lumen-snow/45 outline-none"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="mr-2 grid size-9 shrink-0 place-items-center rounded-lg text-lumen-snow/70 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-lime"
                >
                  {showPassword ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                </button>
              </div>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-red-100"
              >
                <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-red-300" />
                <span>{errorMessage}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-lumen-lime px-4 py-3 text-sm font-bold text-lumen-dark transition-colors hover:bg-white disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-lime"
            >
              {loading ? (
                <span>Ingresando…</span>
              ) : (
                <>
                  <span>Entrar al panel</span>
                  <LogIn aria-hidden="true" className="size-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
