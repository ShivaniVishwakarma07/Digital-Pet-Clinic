export const speciesEmoji = (s = "") =>
  ({
    dog: "🐶",
    cat: "🐱",
    bird: "🦜",
    rabbit: "🐰",
    turtle: "🐢",
    fish: "🐠",
    reptile: "🦎",
  })[s.toLowerCase()] || "🐾";

export function ageLabel(dob) {
  if (!dob) return "Age not set";
  const months = Math.max(
    0,
    Math.floor((Date.now() - new Date(dob)) / (30.44 * 864e5)),
  );
  if (months < 12) return `${months} ${months === 1 ? "Month" : "Months"}`;
  const y = Math.round((months / 12) * 2) / 2;
  return `${y} ${y === 1 ? "Year" : "Years"}`;
}

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
export const fmtDay = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
export const fmtTime = (d) =>
  new Date(d).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
export const money = (n) => "₹ " + Number(n || 0).toLocaleString("en-IN");
