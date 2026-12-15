import { useEffect, useState } from "react";
import { contentApi } from "../api/api";

export function useResource(path) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!path) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    contentApi
      .read(path, controller.signal)
      .then((data) => {
        if (active) {
          setResult({
            path,
            version,
            data,
            error: null,
          });
        }
      })
      .catch((error) => {
        if (active && error.name !== "AbortError") {
          setResult({
            path,
            version,
            data: null,
            error,
          });
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [path, version]);

  function reload() {
    setVersion((current) => current + 1);
  }

  if (!path) {
    return {
      data: null,
      error: null,
      loading: false,
      reload,
    };
  }

  const current =
    result?.path === path && result?.version === version;

  return {
    data: current ? result.data : null,
    error: current ? result.error : null,
    loading: !current,
    reload,
  };
}