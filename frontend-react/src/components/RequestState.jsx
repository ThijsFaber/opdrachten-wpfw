import { ErrorNotice } from "./ErrorNotice";

export function RequestState({ resource }) {
  if (resource.loading) {
    return <p role="status">Gegevens laden…</p>;
  }

  return (
    <div>
      <ErrorNotice error={resource.error} />

      <button type="button" onClick={resource.reload}>
        Opnieuw proberen
      </button>
    </div>
  );
}