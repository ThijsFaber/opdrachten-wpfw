import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router";

import { authApi } from "../api/api";
import { useAuth } from "./auth";
import { ErrorNotice, FormFields } from "../components";
import {
  focusFirstError,
  validateFields,
} from "../utils/validation";

export default function AuthPage({ mode }) {
  const registering = mode === "register";
  const navigate = useNavigate();
  const location = useLocation();

  const { user, loading, login } = useAuth();

  const [values, setValues] = useState({
    email: location.state?.email || "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const fields = [
    {
      name: "email",
      label: "E-mailadres",
      type: "email",
      autoComplete: "username",
    },
    {
      name: "password",
      label: "Wachtwoord",
      type: "password",
      autoComplete: registering
        ? "new-password"
        : "current-password",
      passwordPolicy: registering,
      minLength: registering ? 8 : undefined,
      hint: registering
        ? "Minimaal 8 tekens met een hoofdletter, kleine letter, cijfer en speciaal teken."
        : undefined,
    },
  ];

  function changeField(name, value) {
    setValues((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function submit(event) {
    event.preventDefault();

    if (busy) {
      return;
    }

    const nextErrors = validateFields(values, fields);

    setErrors(nextErrors);
    setError(null);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors);
      return;
    }

    setBusy(true);

    const credentials = {
      email: values.email.trim(),
      password: values.password,
    };

    try {
      if (registering) {
        await authApi.register(credentials);

        navigate("/login", {
          replace: true,
          state: {
            email: credentials.email,
            message:
              "Registratie gelukt. Je account heeft de rol Gast. Log nu in.",
          },
        });
      } else {
        await login(credentials);

        navigate("/projecten", {
          replace: true,
          state: {
            message: "Je bent ingelogd.",
          },
        });
      }
    } catch (requestError) {
      setError(requestError);

      setValues((current) => ({
        ...current,
        password: "",
      }));
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <p role="status">Aanmeldstatus controleren…</p>;
  }

  if (user) {
    return (
      <section>
        <h1>Je bent al aangemeld</h1>
        <p>Aangemeld als {user.email}.</p>
        <Link to="/projecten">Naar projecten</Link>
      </section>
    );
  }

  return (
    <section>
      <h1>{registering ? "Registreren als Gast" : "Inloggen"}</h1>

      {location.state?.message && (
        <p className="notice" role="status">
          {location.state.message}
        </p>
      )}

      <ErrorNotice error={error} />

      <form onSubmit={submit} noValidate aria-busy={busy}>
        <fieldset disabled={busy}>
          <legend>
            {registering ? "Nieuw account" : "Inloggegevens"}
          </legend>

          <FormFields
            fields={fields}
            values={values}
            errors={errors}
            onChange={changeField}
          />

          <button type="submit">
            {busy
              ? "Bezig…"
              : registering
                ? "Registreren"
                : "Inloggen"}
          </button>
        </fieldset>
      </form>

      {busy && (
        <p role="status">Je aanvraag wordt verwerkt…</p>
      )}

      <p>
        {registering ? (
          <Link to="/login">Ik heb al een account</Link>
        ) : (
          <Link to="/registreren">Een Gast-account maken</Link>
        )}
      </p>
    </section>
  );
}