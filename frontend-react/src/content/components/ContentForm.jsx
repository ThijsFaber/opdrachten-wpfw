import { useState } from "react";

import {
  ErrorNotice,
  FormFields,
} from "../../../components";

import {
  focusFirstError,
  validateFields,
} from "../../../utils/validation";

export function ContentForm({ config, initial, onSave }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      config.fields.map((field) => [
        field.name,
        initial[field.name] ?? "",
      ]),
    ),
  );

  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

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

    const nextErrors = validateFields(values, config.fields);

    setErrors(nextErrors);
    setError(null);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors);
      return;
    }

    const payload = Object.fromEntries(
      config.fields.map((field) => [
        field.name,
        values[field.name].trim(),
      ]),
    );

    setBusy(true);

    try {
      await onSave(payload);
    } catch (requestError) {
      setError(requestError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <ErrorNotice error={error} />

      <form onSubmit={submit} noValidate aria-busy={busy}>
        <fieldset disabled={busy}>
          <legend>{config.singular}gegevens</legend>

          <FormFields
            fields={config.fields}
            values={values}
            errors={errors}
            onChange={changeField}
          />

          <button type="submit">
            {busy ? "Opslaan…" : "Opslaan"}
          </button>
        </fieldset>
      </form>

      {busy && (
        <p role="status">De inhoud wordt opgeslagen…</p>
      )}
    </>
  );
}