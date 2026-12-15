import { Link } from "react-router";
import { useAuth } from "./auth/auth";

export default function RequireEditor({ children }) {
  const {
    user,
    loading,
    sessionError,
    canManage,
  } = useAuth();

  if (loading) {
    return <p role="status">Aanmeldstatus controleren…</p>;
  }

  if (sessionError) {
    return (
      <section>
        <h1>Aanmeldstatus niet beschikbaar</h1>
        <p role="alert">
          Je aanmeldstatus kon niet worden gecontroleerd.
          Gebruik de knop bovenaan om opnieuw te proberen.
        </p>
      </section>
    );
  }

  if (!user) {
    return (
      <section>
        <h1>Inloggen vereist</h1>
        <p role="alert">
          Je bent niet aangemeld of je sessie is verlopen.
        </p>
        <Link to="/login">Inloggen</Link>
      </section>
    );
  }

  if (!canManage) {
    return (
      <section>
        <h1>Geen toegang</h1>
        <p role="alert">
          Alleen Editor en Admin mogen projecten en blogposts beheren.
          Je bent aangemeld als Gast.
        </p>
        <Link to="/projecten">Bekijk projecten</Link>
      </section>
    );
  }

  return children;
}