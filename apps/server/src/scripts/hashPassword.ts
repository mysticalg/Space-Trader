import { hashPassword } from "../infrastructure/passwordHash.js";

const password = process.argv[2];

if (!password) {
  console.error("Usage: tsx src/scripts/hashPassword.ts <password>");
  process.exit(1);
}

console.log(hashPassword(password));
