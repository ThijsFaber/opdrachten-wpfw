import { useState } from "react";
import { useNavigate } from "react-router";

import { contentApi } from "../../../api/api";
import { ErrorNotice } from "../../../components";

export function DeleteButton({ config, item }) {
  const navigate = useNavigate();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function remove() {
    if (busy) {
      return;
    }

    const confirmed = window.confirm(
      `Weet je zeker dat je "${item.title}" wilt verwijderen?`,
    );

    if (!confirmed) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      await contentApi.remove(config.endpoint, item.id);

      navigate(config.route, {
        replace: true,
        state: {
          message: `${config.singular} verwijderd.`,
        },
      });
    } catch (requestError) {
      setError(requestError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        className="danger"
        onClick={remove}
        disabled={busy}
      >
        {busy ? "Verwijderen…" : "Verwijderen"}
      </button>

      {busy && (
        <p role="status">De inhoud wordt verwijderd…</p>
      )}

      <ErrorNotice error={error} />
    </div>
  );
}