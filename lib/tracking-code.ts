import "server-only";
import { randomInt } from "node:crypto";

// Sans 0/O ni 1/I/L, faciles à confondre.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const random = (length: number) =>
  Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export const generateReference = () => `OF-${random(5)}`;
export const generateCode = () => random(6);
