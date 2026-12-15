import { useEffect, useRef, useState } from "react";

import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router";

import { useAuth } from "./auth/auth";
import AuthPage from "./auth/AuthPage";
import RequireEditor from "./auth/RequireEditor";
import { ErrorNotice } from "./components";

import {
  ContentDetail,
  ContentEditor,
  ContentList,
} from "./content/pages";

function Header() {
  const {
    user,
    loading,
    sessionError,
    logout,
    refresh,
  } = useAuth();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");

  async function handleLogout() {
    setBusy(true);
    setError(null);
    setMessage("");

    try {
      await logout();
      setMessage("Je bent uitgelogd.");
    } catch (requestError) {
      setError(requestError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <header className="site-header">
      <Link to="/" className="brand">
        Mijn portfolio
      </Link>

      <nav aria-label="Hoofdnavigatie">
        <NavLink to="/projecten">Projecten</NavLink>
        <NavLink to="/blog">Blog</NavLink>

        {!loading && !user && (
          <>
            <NavLink to="/login">Inloggen</NavLink>
            <NavLink to="/registreren">Registreren</NavLink>
          </>
        )}
      </nav>

      <div className="account">
        {loading ? (
          <p role="status">Aanmeldstatus controleren…</p>
        ) : user ? (
          <>
            <p>
              {user.email} — {user.roles.join(", ")}
            </p>

            <button
              type="button"
              onClick={handleLogout}
              disabled={busy}
            >
              {busy ? "Uitloggen…" : "Uitloggen"}
            </button>
          </>
        ) : (
          <p>Niet aangemeld</p>
        )}
      </div>

      {sessionError && (
        <div className="notice error">
          <p role="alert">{sessionError}</p>

          <button
            type="button"
            disabled={loading}
            onClick={() => refresh()}
          >
            Aanmeldstatus opnieuw controleren
          </button>
        </div>
      )}

      <ErrorNotice error={error} />

      {message && (
        <p role="status">{message}</p>
      )}
    </header>
  );
}

function NotFound() {
  return (
    <section>
      <h1>Pagina niet gevonden</h1>
      <p>Deze pagina bestaat niet.</p>
      <Link to="/projecten">Naar projecten</Link>
    </section>
  );
}

export default function App() {
  const location = useLocation();
  const mainRef = useRef(null);

  useEffect(() => {
    mainRef.current?.focus();
  }, [location.pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        Naar hoofdinhoud
      </a>

      <Header />

      <main id="main" className="content-wrapper" ref={mainRef} tabIndex={-1}>
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/projecten" replace />}
          />

          <Route
            path="/projecten"
            element={<ContentList kind="projects" />}
          />

          <Route
            path="/projecten/nieuw"
            element={
              <RequireEditor>
                <ContentEditor kind="projects" />
              </RequireEditor>
            }
          />

          <Route
            path="/projecten/:id"
            element={<ContentDetail kind="projects" />}
          />

          <Route
            path="/projecten/:id/bewerken"
            element={
              <RequireEditor>
                <ContentEditor kind="projects" />
              </RequireEditor>
            }
          />

          <Route
            path="/blog"
            element={<ContentList kind="blogposts" />}
          />

          <Route
            path="/blog/nieuw"
            element={
              <RequireEditor>
                <ContentEditor kind="blogposts" />
              </RequireEditor>
            }
          />

          <Route
            path="/blog/:id"
            element={<ContentDetail kind="blogposts" />}
          />

          <Route
            path="/blog/:id/bewerken"
            element={
              <RequireEditor>
                <ContentEditor kind="blogposts" />
              </RequireEditor>
            }
          />

          <Route
            path="/login"
            element={<AuthPage key="login" mode="login" />}
          />

          <Route
            path="/registreren"
            element={
              <AuthPage key="register" mode="register" />
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer>
        <p>Portfolio</p>
      </footer>
    </>
  );
}