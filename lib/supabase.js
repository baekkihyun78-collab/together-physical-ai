import { createClient } from "@supabase/supabase-js";
// 브라우저에 공개되는 주소와 공개용 키입니다. 데이터는 supabase/migrations의 접근 규칙(RLS)이 지킵니다.
// secret 키나 service_role 키는 절대 넣지 마세요.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const configured = !!(url && key);
let client;
export const supabase = () => (client ??= createClient(url, key));
