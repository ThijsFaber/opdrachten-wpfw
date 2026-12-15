export function safeHttpUrl(value) {
  try {
    const url = new URL(value);

    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.href;
    }
  } catch {
  }

  return null;
}

export function validateFields(values, fields) {
  const errors = {};

  for (const field of fields) {
    const value = String(values[field.name] ?? "").trim();

    if (!value) {
      errors[field.name] = `${field.label} is verplicht.`;
      continue;
    }

    if (field.minLength && value.length < field.minLength) {
      errors[field.name] =
        `${field.label} moet minimaal ${field.minLength} tekens bevatten.`;
      continue;
    }

    if (
      field.type === "email" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      errors[field.name] = "Vul een geldig e-mailadres in.";
    }

    if (field.type === "url" && !safeHttpUrl(value)) {
      errors[field.name] = "Vul een geldige http- of https-URL in.";
    }

    if (
      field.passwordPolicy &&
      (String(values[field.name]).length < 8 ||
        !/[a-z]/.test(values[field.name]) ||
        !/[A-Z]/.test(values[field.name]) ||
        !/[0-9]/.test(values[field.name]) ||
        !/[^a-zA-Z0-9]/.test(values[field.name]))
    ) {
      errors[field.name] =
        "Gebruik minimaal 8 tekens, een kleine letter, " +
        "een hoofdletter, een cijfer en een speciaal teken.";
    }
  }

  return errors;
}

export function focusFirstError(errors) {
  const name = Object.keys(errors)[0];

  if (name) {
    requestAnimationFrame(() => {
      document.getElementById(`field-${name}`)?.focus();
    });
  }
}