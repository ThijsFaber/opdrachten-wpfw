import { safeHttpUrl } from "../../../utils/validation";
import { formatDate } from "../../../utils/formatDate";

export function ContentInfo({ config, item, compact = false }) {
  return (
    <dl>
      {!compact && (
        <div>
          <dt>ID</dt>
          <dd>{item.id}</dd>
        </div>
      )}

      {config.fields
        .filter((field) => field.name !== "title")
        .map((field) => {
          const value = item[field.name] ?? "";
          const url =
            field.type === "url"
              ? safeHttpUrl(value)
              : null;

          const displayedValue =
            compact && field.multiline && value.length > 180
              ? `${value.slice(0, 180)}…`
              : value;

          return (
            <div key={field.name}>
              <dt>{field.label}</dt>

              <dd className={field.multiline ? "prose" : undefined}>
                {url ? (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {value}
                  </a>
                ) : (
                  displayedValue
                )}
              </dd>
            </div>
          );
        })}

      <div>
        <dt>{config.dateLabel}</dt>
        <dd>
          <time dateTime={item[config.dateField]}>
            {formatDate(item[config.dateField])}
          </time>
        </dd>
      </div>
    </dl>
  );
}