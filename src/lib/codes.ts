import { customAlphabet } from "nanoid";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const makeJoinCode = customAlphabet(alphabet, 6);
