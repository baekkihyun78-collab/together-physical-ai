import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { QUESTIONS, find, isMissing } from "../content/survey.js";
import { clean, group, phase, toCsv } from "../lib/survey.js";

test("문항에 있는 답만 받고, 보이지 않는 문항의 답은 버린다", () => {
  const a = clean({ pai: "new", structure: "없는 답", robots: ["arm", "x"], paid: "no", paid_used: ["claude"], ai_used: ["etc"], ai_used_other: " 뤼튼 ", wish: "  좋아요 ", extra: 1 });
  assert.deepEqual(a, { pai: "new", robots: ["arm"], ai_used: ["etc"], ai_used_other: "뤼튼", paid: "no", wish: "좋아요" });
});

test("필수 문항과 조건부 문항을 확인한다", () => {
  assert.equal(QUESTIONS.length, 12); // 11문항과 10-1번
  const paidUsed = find("paid_used", "multi");
  assert.equal(isMissing(paidUsed, { paid: "no" }), false);
  assert.equal(isMissing(paidUsed, { paid: "yes" }), true);
  assert.equal(isMissing(paidUsed, { paid: "yes", paid_used: ["etc"] }), true); // 기타 내용이 비어 있음
  assert.equal(isMissing(find("wish", "text"), {}), false);
});

test("접수 상태와 수준을 계산한다", () => {
  const now = Date.parse("2027-01-10T00:00:00Z"), s = { is_open: true, opens_at: null, closes_at: null };
  assert.equal(phase(s, now), "open");
  assert.equal(phase({ ...s, is_open: false }, now), "closed");
  assert.equal(phase({ ...s, opens_at: "2027-01-11T00:00:00Z" }, now), "before");
  assert.equal(phase({ ...s, closes_at: "2027-01-10T00:00:00Z" }, now), "closed");
  assert.equal(group({ pai: "new", structure: "none", coding: "none" }), "beginner");
  assert.equal(group({ pai: "well", structure: "used", coding: "work" }), "mid");
});

test("CSV에서 수식과 따옴표를 안전하게 바꾼다", () => {
  const csv = toCsv([{ id: 1, submitted_at: "2026-12-31T00:00:00Z", answers: { wish: '=1+"a"' } }]);
  assert.ok(csv.includes(`"'=1+""a"""`));
});

test("DB 접근 규칙: 접수 중에만 보내고 관리자만 보고 지운다", async () => {
  const db = new PGlite(), admin = "00000000-0000-0000-0000-000000000001", other = "00000000-0000-0000-0000-000000000002";
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;`);
  for (const f of readdirSync("supabase/migrations").sort()) await db.exec(readFileSync(`supabase/migrations/${f}`, "utf8"));
  await db.exec(`insert into auth.users values ('${admin}'), ('${other}'); insert into public.survey_admins values ('${admin}');`);
  const as = async (role, uid, sql) => { await db.exec(`reset role; select set_config('app.uid', '${uid}', false); set role ${role};`); return db.query(sql); };
  const insert = `insert into public.presurvey_responses (answers) values ('{"pai":"new"}')`, select = "select * from public.presurvey_responses";
  await as("anon", "", insert);
  await assert.rejects(as("anon", "", select), /permission denied/);
  assert.equal((await as("authenticated", other, select)).rows.length, 0);
  assert.equal((await as("authenticated", admin, select)).rows.length, 1);
  assert.equal((await as("authenticated", other, "update public.survey_settings set is_open = false")).affectedRows, 0);
  assert.equal((await as("authenticated", admin, "update public.survey_settings set is_open = false")).affectedRows, 1);
  await assert.rejects(as("anon", "", insert), /row-level security/); // 마감 뒤에는 거절
  assert.equal((await as("authenticated", other, "delete from public.presurvey_responses")).affectedRows, 0);
  assert.equal((await as("authenticated", admin, "delete from public.presurvey_responses")).affectedRows, 1);
  await db.close();
});
