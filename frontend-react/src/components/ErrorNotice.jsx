import { Link } from "react-router";

export function ErrorNotice({ error }) {
  if (!error) {
    return null;
  }

  return (
    <div className="notice error" role="alert">
      <p>{error.message}</p>

      {error.status === 401 && (
        <Link to="/login">Naar inloggen</Link>
      )}
    </div>
  );
}