export function FormFields({
  fields,
  values,
  errors,
  onChange,
}) {
  return fields.map((field) => {
    const id = `field-${field.name}`;
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;

    const describedBy = [
      field.hint ? hintId : null,
      errors[field.name] ? errorId : null,
    ]
      .filter(Boolean)
      .join(" ");

    const inputProps = {
      id,
      name: field.name,
      value: values[field.name] ?? "",
      required: true,
      minLength: field.minLength,
      autoComplete: field.autoComplete,
      "aria-invalid": Boolean(errors[field.name]),
      "aria-describedby": describedBy || undefined,

      onChange: (event) => {
        onChange(field.name, event.target.value);
      },
    };

    return (
      <div className="field" key={field.name}>
        <label htmlFor={id}>{field.label}</label>

        {field.hint && (
          <p className="hint" id={hintId}>
            {field.hint}
          </p>
        )}

        {field.multiline ? (
          <textarea {...inputProps} rows={7} />
        ) : (
          <input
            {...inputProps}
            type={field.type || "text"}
          />
        )}

        {errors[field.name] && (
          <p className="field-error" id={errorId}>
            {errors[field.name]}
          </p>
        )}
      </div>
    );
  });
}