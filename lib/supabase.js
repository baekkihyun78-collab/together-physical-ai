import { createClient } from "@supabase/supabase-js";
// 브라우저에 공개되는 주소와 공개용 키입니다. 데이터는 supabase/migrations의 접근 규칙(RLS)이 지킵니다.
// secret 키나 service_role 키는 절대 넣지 마세요.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const configured = !!(url && key);
let visitor, admin;
// 설문 제출용. 로그인 세션을 쓰지 않아서, 관리자가 로그인한 브라우저에서도 방문자로 제출합니다.
export const visitorClient = () => (visitor ??= createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "survey-visitor" },
}));
// 관리자 화면용. 로그인 세션을 브라우저에 보관합니다.
export const adminClient = () => (admin ??= createClient(url, key));
