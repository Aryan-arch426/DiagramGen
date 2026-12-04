import { test } from "node:test";
import assert from "node:assert/strict";
import { profileFile, schemaText } from "./csv.ts";

const csv = (name: string, text: string) => new File([text], name);

test("handles quoted commas and Windows line endings", async () => {
  const t = await profileFile(csv("people.csv", 'id,name\r\n1,"Smith, Ann"\r\n2,Bob\r\n'));
  assert.deepEqual(t.cols.map((c) => c.name), ["id", "name"]);
  assert.equal(t.rows, 2);
  assert.equal(t.cols[0].type, "integer");
});

test("reads semicolon separated files instead of one giant column", async () => {
  const t = await profileFile(csv("shop.csv", "id;name;price\n1;pen;1.5\n2;ink;\n"));
  assert.deepEqual(t.cols.map((c) => c.name), ["id", "name", "price"]);
  assert.equal(t.cols[2].type, "number");
  assert.equal(t.cols[2].nullPct, 50);
});

test("reads tab separated files", async () => {
  const t = await profileFile(csv("t.csv", "a\tb\n1\t2\n"));
  assert.equal(t.cols.length, 2);
});

test("detects semicolons when a quoted header contains commas and escaped quotes", async () => {
  const t = await profileFile(csv("people.csv", '"Last, First, ""Nickname""";age\r\n"Smith, Ann, A";34\r\n'));
  assert.deepEqual(t.cols.map((c) => [c.name, c.type]), [
    ['Last, First, "Nickname"', "text"],
    ["age", "integer"],
  ]);
});

test("detects tabs after a multiline quoted header", async () => {
  const t = await profileFile(csv("people.csv", '"Full\r\nname"\tage\r\nAnn\t34\r\n'));
  assert.deepEqual(t.cols.map((c) => [c.name, c.type]), [
    ["Full\r\nname", "text"],
    ["age", "integer"],
  ]);
});

test("schema text flags all-unique columns and sends no row values", async () => {
  const t = await profileFile(csv("users.csv", "id,email\n1,secret-one@example.com\n2,secret-two@example.com\n"));
  const text = schemaText([t]);
  assert.match(text, /id: integer, 0% null, all values unique/);
  assert.doesNotMatch(text, /secret/);
});
