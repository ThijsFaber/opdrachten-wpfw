import { useLocation } from "react-router";

export function FlashMessage() {
  const location = useLocation();

  if (!location.state?.message) {
    return null;
  }

  return (
    <p className="notice" role="status">
      {location.state.message}
    </p>
  );
}