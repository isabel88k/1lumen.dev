/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "../supabase";

/** @param {{ children: import("react").ReactNode }} props */
export default function ProtectedRoute({ children }) {
  const [allowed, setAllowed] = useState(isSupabaseConfigured ? null : false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;
    let active = true;

    const check = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active) return;
        if (!user) {
          setAllowed(false);
          return;
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (active) setAllowed(profile?.role === "admin");
      } catch {
        if (active) setAllowed(false);
      }
    };

    check();
    return () => {
      active = false;
    };
  }, []);

  if (allowed === null) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#141517] text-sm font-medium text-lumen-snow/80">
        Verificando sesión…
      </div>
    );
  }
  if (!allowed) return <Navigate to="/login" replace />;

  return children;
}
