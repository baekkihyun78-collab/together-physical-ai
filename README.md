# 함께하는 피지컬 AI

Next.js로 만든 웹사이트입니다. 메뉴와 내용은 `메뉴구성.xlsx`를 따릅니다.

## 내 컴퓨터에서 열기

1. [Node.js](https://nodejs.org) LTS 버전(22 이상)을 설치합니다.
2. 윈도우에서는 `start.bat`을 두 번 누릅니다. 처음 한 번은 필요한 파일을 내려받느라 시간이 걸립니다.
3. 브라우저에서 http://localhost:3000 이 열립니다.

직접 명령을 입력하려면 이 폴더에서 `npm install`, `npm run dev`를 차례로 실행하세요. 계산 검증은 `npm test`입니다.

## 내용 고치기

| 고칠 것 | 파일 |
|---|---|
| 사이트 이름, 메뉴 | `content/site.js` |
| 유튜브 영상 | `content/videos.js` (주소의 `v=` 뒤 11글자를 id에 넣기) |
| 용어집 | `content/glossary.js` |
| 자료실 | `content/resources.js` |
| 설문 문항 | `content/survey.js` |
| 각 페이지의 글 | `app/` 아래 같은 이름의 폴더 안 `page.jsx` |
| 색과 글꼴 | `app/globals.css` 맨 위 `:root` |
| 로봇팔 자동 동작 | `lib/sim/paths.js` |

## 휴머노이드 채팅에 LLM 연결하기

연결하지 않아도 정해진 규칙으로 명령을 해석합니다. LLM을 쓰려면 `.env.example`을 `.env.local`로 복사하고 `ANTHROPIC_API_KEY`에 API 키를 넣은 뒤 다시 실행하세요. 키는 서버에서만 쓰이고, 사용량만큼 요금이 나옵니다.

공개 배포 전에는 사용량 제한을 꼭 보강하세요. 지금의 제한(1분에 10번)은 서버 한 대 안에서만 셉니다. API 콘솔에서 월 사용 한도도 함께 정하는 것이 안전합니다.

## 배포와 자동 반영

- GitHub 저장소의 `main` 브랜치에 올리면 Vercel이 새 버전을 자동으로 배포합니다.
- Vercel 환경변수: `NEXT_PUBLIC_SITE_URL`(실제 주소), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. LLM을 쓰면 `ANTHROPIC_API_KEY`도 넣습니다. 값을 바꾼 뒤에는 다시 배포해야 반영됩니다.
- Supabase 값이 없으면 설문과 관리자 페이지는 준비 중 화면으로 나옵니다.

## 설문과 관리자 페이지(Supabase)

`/survey`는 로봇 교육 사전 설문(11문항, 3단계)이고, `/admin`에서 그래프, 응답 목록, 접수 기간 설정, CSV 내려받기를 할 수 있습니다.
설문 첫 화면의 QR코드(`public/survey-qr.svg`)는 `https://www.epic-robotics.com/survey`로 연결됩니다. 사이트 주소가 바뀌면 QR코드도 새로 만들어 바꿔야 합니다.
문항의 문구나 보기를 바꾸면 설문, 그래프, CSV에 함께 반영됩니다. 응답을 받기 시작한 뒤에는 `id`와 `v` 값을 바꾸지 마세요.

지금 쓰는 Supabase 프로젝트(`survey-site`)에는 테이블과 관리자 계정이 이미 있으므로 **아래 SQL을 다시 실행하지 않습니다.** 새 프로젝트로 옮길 때만 다음 순서로 준비하세요.

1. `supabase/migrations`의 SQL을 Supabase의 SQL Editor에서 실행합니다.
2. Authentication의 Users에서 관리자 계정을 만듭니다.
3. SQL Editor에서 아래를 실행해 관리자 명단에 넣습니다. 이메일은 실제 주소로 바꾸세요.

```sql
insert into public.survey_admins (user_id) select id from auth.users where email = '관리자 이메일';
```

방문자는 접수 중일 때 보내기만 할 수 있고, 조회와 삭제, 접수 설정은 관리자 명단에 있는 계정만 할 수 있습니다. 한 사람이 여러 번 보내는 것은 막지 않습니다.
