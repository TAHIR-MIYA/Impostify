const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const makeCode = (rng: () => number = Math.random) =>
  Array.from({ length: 6 }, () => ALPHABET[Math.floor(rng() * ALPHABET.length)]).join("");
