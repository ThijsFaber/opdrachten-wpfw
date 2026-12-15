import {
  Link,
  useNavigate,
  useParams,
} from "react-router";

import { contentApi } from "../../../api/api";
import { useResource } from "../../../hooks/useResource";
import { RequestState } from "../../../components";

import { contentTypes } from "../content";
import { ContentForm } from "../components/ContentForm";

export function ContentEditor({ kind }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const config = contentTypes[kind];
  const editing = id !== undefined;

  const resource = useResource(
    editing
      ? `${config.endpoint}/${encodeURIComponent(id)}`
      : null,
  );

  async function save(values) {
    const saved = editing
      ? await contentApi.update(config.endpoint, id, values)
      : await contentApi.create(config.endpoint, values);

    navigate(`${config.route}/${saved.id}`, {
      replace: true,
      state: {
        message: `${config.singular} opgeslagen.`,
      },
    });
  }

  if (editing && (resource.loading || resource.error)) {
    return (
      <section>
        <h1>{config.singular} bewerken</h1>
        <RequestState resource={resource} />
        <p>
          <Link to={config.route}>Terug naar het overzicht</Link>
        </p>
      </section>
    );
  }

  return (
    <section>
      <h1>
        {config.singular} {editing ? "bewerken" : "toevoegen"}
      </h1>

      <ContentForm
        key={`${kind}:${id ?? "new"}`}
        config={config}
        initial={editing ? resource.data : {}}
        onSave={save}
      />

      <p>
        <Link
          to={
            editing
              ? `${config.route}/${encodeURIComponent(id)}`
              : config.route
          }
        >
          Annuleren
        </Link>
      </p>
    </section>
  );
}