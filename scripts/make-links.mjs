import { readFile, writeFile } from "node:fs/promises";
import { invitation, siteOrigin } from "../invitation.ts";

function parseCsv(source) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (!quoted && (character === "," || character === "\n")) {
      row.push(field);
      field = "";
      if (character === "\n") {
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else if (character !== "\r" || quoted) {
      field += character;
    }
  }
  if (quoted) throw new Error("The guest CSV has an unterminated quoted field.");
  row.push(field);
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

const csvLine = (fields) => fields.map((field) => '"' + String(field).replaceAll('"', '""') + '"').join(",");
const normalizeName = (name) => Array.from(name.trim().replace(/\s+/gu, " ")).slice(0, 40).join("");

try {
  const base = new URL(process.env.INVITATION_URL || siteOrigin() || "");
  if (!["https:", "http:"].includes(base.protocol)) throw new Error("Set the real web address in invitation.ts (details.siteUrl).");
  const template = process.env.INVITATION_MESSAGE_TEMPLATE || invitation.guestMessageTemplate;
  if (!template?.includes("{link}")) throw new Error("Add the approved message template with a {link} field.");

  const input = process.argv[2] ?? "guests.csv";
  const output = process.argv[3] ?? "guests-output.csv";
  const [head = [], ...guests] = parseCsv((await readFile(input, "utf8")).replace(/^\uFEFF/, ""));
  const columns = head.map((column) => column.trim().toLowerCase());
  const nameIndex = columns.indexOf("name");
  const phoneIndex = columns.indexOf("phone");
  const langIndex = columns.indexOf("lang");
  if (nameIndex < 0 || phoneIndex < 0) throw new Error("Include name and phone columns in the guest CSV.");

  const results = guests.map((guest, index) => {
    const name = normalizeName(guest[nameIndex] ?? "");
    const phone = (guest[phoneIndex] ?? "").replace(/[\s()+-]/g, "");
    if (!name || !/^[1-9]\d{7,14}$/.test(phone)) throw new Error("Check the name and international phone number on row " + (index + 2) + ".");
    const url = new URL(base);
    url.searchParams.set("to", name);
    if (langIndex >= 0 && guest[langIndex]?.trim().toLowerCase() === "ur") url.searchParams.set("lang", "ur");
    const message = template.replaceAll("{name}", () => name).replaceAll("{link}", () => url.href);
    const whatsapp = "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
    return [name, phone, url.href, message, whatsapp];
  });

  const body = [csvLine(["name", "phone", "invitation", "message", "whatsapp"]), ...results.map(csvLine)].join("\n") + "\n";
  await writeFile(output, "\uFEFF" + body, "utf8");
  process.stdout.write(body);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
