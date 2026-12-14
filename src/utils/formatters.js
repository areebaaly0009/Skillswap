export function formatDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return date.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatShortDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTimeOnly(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatRelativeWindow(isoString, nowMs) {
  const diffMs = new Date(isoString).getTime() - nowMs;
  const absMins = Math.round(Math.abs(diffMs) / 60000);
  if (absMins < 1) return "Just now";
  if (absMins < 60) {
    return diffMs >= 0 ? `In ${absMins}m` : `${absMins}m ago`;
  }
  const hours = Math.floor(absMins / 60);
  const mins = absMins % 60;
  if (hours < 24) {
    const label = mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    return diffMs >= 0 ? `In ${label}` : `${label} ago`;
  }
  const days = Math.floor(hours / 24);
  return diffMs >= 0 ? `In ${days}d` : `${days}d ago`;
}

export function toLocalDateTimeInputValue(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
