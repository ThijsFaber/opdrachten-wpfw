import { Link, useParams } from "react-router";

import { useAuth } from "../../../auth/auth";
import { useResource } from "../../../hooks/useResource";

import {
  FlashMessage,
  RequestState,
} from "../../../components";

import { contentTypes } from "../content";
import { ContentInfo } from "../components/ContentInfo";
import { DeleteButton } from "../components/DeleteButton";

export function ContentDetail({ kind }) {
  const { id } = useParams();
  const config = contentTypes[kind];
  const { canManage } = useAuth();

  const resource = useResource(
    `${config.endpoint}/${encodeURIComponent(id)}`,
  );

  if (resource.loading || resource.error) {
    return (
      <section>
        <h1>{config.singular}</h1>
        <RequestState resource={resource} />
        <p>
          <Link to={config.route}>Terug naar het overzicht</Link>
        </p>
      </section>
    );
  }

  const item = resource.data;

  return (
    <article>
      <p>
        <Link to={config.route}>Terug naar het overzicht</Link>
      </p>

      <h1>{item.title}</h1>

      <FlashMessage />

      <ContentInfo config={config} item={item} />

      {canManage && (
        <div className="actions">
          <Link
            className="button"
            to={`${config.route}/${item.id}/bewerken`}
          >
            Bewerken
          </Link>

          <DeleteButton
            key={`${kind}:${item.id}`}
            config={config}
            item={item}
          />
        </div>
      )}
    </article>
  );
}