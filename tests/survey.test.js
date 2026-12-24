import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { QUESTIONS } from "../content/survey.js";
import { cleanAnswers, countAnswers, toCsv } from "../lib/survey.js";

test("문항에 있는 답만 받고 필수 문항을 확인한다", () => {
  assert.ok(cleanAnswers(QUESTIONS, {}).error);
  const { answers, error } = cleanAnswers(QUESTIONS, { satisfaction: "그렇다", interest: ["드론", "없는 답"], comment: "  좋아요 ", extra: 1 });
  assert.equal(error, undefined);
  assert.deepEqual(answers, { satisfaction: "그렇다", interest: ["드론"], comment: "좋아요" });
  assert.equal(countAnswers(QUESTIONS[1], [{ answers }, { answers: {} }])[1].count, 1);
});

test("CSV에서 수식과 따옴표를 안전하게 바꾼다", () => {
  const csv = toCsv(QUESTIONS, [{ created_at: "t", answers: { comment: '=1+"a"' } }]);
  assert.ok(csv.includes(`"'=1+""a"""`));
});

test("DB 접근 규칙: 누구나 보내고 관리자만 본다", async () => {
  const db = new PGlite(), admin = "00000000-0000-0000-0000-000000000001", other = "00000000-0000-0000-0000-000000000002";
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;`);
  for (const f of readdirSync("supabase/migrations").sort()) await db.exec(readFileSync(`supabase/migrations/${f}`, "utf8"));
  await db.exec(`insert into auth.users values ('${admin}'), ('${other}'); insert into public.admins values ('${admin}');`);
  const as = async (role, uid, sql) => { await db.exec(`reset role; select set_config('app.uid', '${uid}', false); set role ${role};`); return db.query(sql); };
  const insert = `insert into public.survey_responses (answers) values ('{"satisfaction":"그렇다"}')`, select = "select * from public.survey_responses";
  await as("anon", "", insert);
  await assert.rejects(as("anon", "", select), /permission denied/);
  await assert.rejects(as("anon", "", "insert into public.survey_responses (answers) values ('{}')"), /check constraint/);
  await assert.rejects(as("anon", "", `insert into public.survey_responses (answers, created_at) values ('{"a":1}', now())`), /permission denied/);
  assert.equal((await as("authenticated", other, select)).rows.length, 0);
  assert.equal((await as("authenticated", admin, select)).rows.length, 1);
  await assert.rejects(as("authenticated", other, `insert into public.admins values ('${other}')`), /permission denied/);
  await assert.rejects(as("authenticated", admin, "delete from public.survey_responses"), /permission denied/);
  await db.close();
});
