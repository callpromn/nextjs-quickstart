# CallPro RTC SDK — Next.js Quickstart

Энэхүү файл нь төсөл дээр ажиллах AI туслах болон хөгжүүлэгчдэд зориулсан товч заавар юм. SDK-ийн хэрэглээний дэлгэрэнгүй тайлбарыг `README.md`-ээс үзнэ үү.

## Төслийн тухай

CallPro-ийн RTC багцуудыг Next.js (App Router) дээр нэвтрүүлэх жишээ төсөл. Нэг ижил дуудлагын аппыг хоёр хувилбараар харуулна:

- **Core** (`components/CoreDialer.tsx`) — `@callpromn/rtc-sdk`-ийг шууд ашиглаж, төлөв болон event-ийг өөрөө удирдана.
- **Component** (`components/WebComponentDialer.tsx`) — `@callpromn/rtc-kit-react`-ийн бэлэн component болон `ClientProvider`-ийг ашиглана.

React төсөлд хурдан нэвтрүүлэх бол **Component** хувилбарыг, дуудлагын урсгал болон UI-г бүрэн удирдах шаардлагатай бол **Core** хувилбарыг сонгоно. Нэг аппликейшнд хоёр хувилбарыг зэрэг холбох шаардлагагүй.

## Командууд

Node.js 20.9 буюу түүнээс дээш хувилбар болон `pnpm` шаардлагатай.

```bash
pnpm install
cp .env.example .env.local
pnpm dev                  # http://localhost:3000
pnpm exec tsc --noEmit    # төрлийн шалгалт
pnpm lint
pnpm build
```

Өөрчлөлт хийсний дараа төрлийн шалгалт, `pnpm lint`, `pnpm build` гурвыг ажиллуулж шалгана. Багц удирдахад зөвхөн `pnpm` ашиглана.

## Файлын бүтэц

| Файл                                | Үүрэг                                                                |
| ----------------------------------- | -------------------------------------------------------------------- |
| `app/api/rtc-config/route.ts`       | API key-г signaling token болгон солиод тохиргоог client-д дамжуулна |
| `components/ClientWrapper.tsx`      | Тохиргоог татаж, `ClientProvider`-ийг үүсгэнэ                        |
| `components/CoreDialer.tsx`         | Core хувилбар                                                        |
| `components/WebComponentDialer.tsx` | Component хувилбар                                                   |
| `components/InCallControls.tsx`     | Дуудлагын үеийн товчлуур (DTMF)                                      |
| `components/CallSoundSettings.tsx`  | Хонхны дуу болон товчлуурын дууны тохиргоо                           |
| `components/useRtcKitReady.ts`      | Web component-уудыг client талд ачаална                              |

## Орчны хувьсагч

Дараах таван хувьсагчийг `.env.local`-д тохируулна. Утгуудыг CallPro-оос авна.

| Хувьсагч              | Тайлбар                                             |
| --------------------- | --------------------------------------------------- |
| `SOCKET_URL`          | Signaling server-ийн хаяг                           |
| `PHONE_NUMBER`        | Байгууллагын утасны дугаар                          |
| `OUTBOUND_ROOM`       | Гарах дуудлагын room                                |
| `INBOUND_ROOM`        | Ирэх дуудлагын room                                 |
| `CALLPRO_RTC_API_KEY` | Signaling token авах API key (**нууц**, server тал) |

Аль нэг нь дутуу бол `/api/rtc-config` нь `500`, token авч чадаагүй бол `502` буцаана.

## Аюулгүй байдал

- `CALLPRO_RTC_API_KEY`-г зөвхөн server талд ашиглана. Client код, `NEXT_PUBLIC_` хувьсагч, log болон git-д хэзээ ч оруулахгүй.
- `@callpromn/rtc-sdk/server`-ийг зөвхөн server талын кодоос import хийнэ.
- Жишээ `/api/rtc-config` route нь хэрэглэгчийг шалгадаггүй. Production-д ашиглахын өмнө өөрийн нэвтрэлтийн шалгалтыг заавал нэмнэ. Эс бөгөөс хаягийг мэдэх хэн ч signaling token авах боломжтой.
- `/api/rtc-config`-ийн хариуг cache-лэхгүй (`Cache-Control: no-store`).
- Утасны дугаар, token болон дуудлагын үед дарсан цифрийг log-д бичихгүй. Дарсан цифр нь PIN код эсвэл картын дугаар байж болно.

## Код бичихэд анхаарах зүйлс

- Дуудлагын client, web component болон микрофон нь browser шаарддаг тул холбогдох component-д `"use client"` ашиглана.
- `@callpromn/rtc-kit`-ийг server талд import хийхгүй. `useRtcKitReady`-ийн адил client талд динамикаар ачаална.
- Component unmount болоход `disconnect()`-ийг заавал дуудна. Нэг хуудсанд нэг л идэвхтэй холболт байлгана.
- `rtc-kit-react`-ийн component-ууд болон `useClientContext`-ийг зөвхөн `ClientProvider` дотор ашиглана.
- Дуудлагын үеийн цифрийг залгасан дугаараас тусад нь хадгална. `Numpad` нь `maxLength`-д хүрсний дараа товч хүлээж авдаггүй.
- DTMF дохио илгээх боломж нь `@callpromn/rtc-sdk` 0.3.2 болон `@callpromn/rtc-kit-react` 0.2.1-ээс хойшхи хувилбаруудад дэмжигдэнэ. Эдгээр болон өмнөх хувилбарт товчлуур зөвхөн дуугарна.
- Микрофон нь зөвхөн `https://` эсвэл `localhost` дээр ажиллана. `next.config.ts`-ийн `Permissions-Policy` дахь `microphone=(self)` тохиргоог хэвээр үлдээнэ.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
