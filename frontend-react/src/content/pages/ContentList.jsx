import { Link } from "react-router";

import { useAuth } from "../../../auth/auth";
import { useResource } from "../../../hooks/useResource";

import {
  FlashMessage,
  RequestState,
} from "../../../components";

import { contentTypes } from "../content";
import { ContentInfo } from "../components/ContentInfo";

export function ContentList({ kind }) {
  const config = contentTypes[kind];
  const { canManage } = useAuth();

  const resource = useResource(`${config.endpoint}/`);

  return (
    <section>
      <h1>{config.title}</h1>

      <FlashMessage />

      {canManage && (
        <p>
          <Link className="button" to={`${config.route}/nieuw`}>
            {config.singular} toevoegen
          </Link>
        </p>
      )}

      {resource.loading || resource.error ? (
        <RequestState resource={resource} />
      ) : resource.data.length === 0 ? (
        <p role="status">
          Er zijn nog geen {config.title.toLowerCase()}.
        </p>
      ) : (
        <ul className="cards">
          {resource.data.map((item) => (
            <li className="card" key={item.id}>
              <article>
                <h2>
                  <Link to={`${config.route}/${item.id}`}>
                    {item.title}
                  </Link>
                </h2>

                <ContentInfo
                  config={config}
                  item={item}
                  compact
                />
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}