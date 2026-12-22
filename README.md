# CallPro RTC SDK — Next.js Quickstart

CallPro-ийн RTC багцуудыг Next.js (App Router) дээр нэвтрүүлэх албан ёсны жишээ төсөл. Нэг ижил дуудлагын аппыг **хоёр өөр хувилбараар** зэрэгцүүлэн харуулна:

1. **Core** — `@callpromn/rtc-sdk`-ийн API-г шууд ашиглаж, UI болон төлөвийг өөрөө бичнэ.
2. **Component** — `@callpromn/rtc-kit-react`-ийн бэлэн component болон `ClientProvider`-ийг ашиглана.

Дэлгэрэнгүй API-г багц бүрийн npm дээрх README-ээс үзнэ үү.

## Ашигласан багцууд

| Багц                                                                                 | Үүрэг                                                    |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| [`@callpromn/rtc-sdk`](https://www.npmjs.com/package/@callpromn/rtc-sdk)             | Дуудлагын цөм SDK: signaling (Socket.IO) ба WebRTC media |
| [`@callpromn/rtc-kit`](https://www.npmjs.com/package/@callpromn/rtc-kit)             | Framework-аас хамааралгүй Web Components UI element-үүд  |
| [`@callpromn/rtc-kit-react`](https://www.npmjs.com/package/@callpromn/rtc-kit-react) | React wrapper component, `ClientProvider` ба hook-ууд    |

## Шаардлага

- **Node.js 20.9+** (Next.js 16-ийн шаардлага), pnpm
- **CallPro tenant-ийн тохиргоо**: signaling server-ийн хаяг, RTC API key, inbound/outbound room-ийн нэр, утасны дугаар. Эдгээр утгыг CallPro platform дээрх tenant-ийн тохиргооноос авна.

## Суулгах ба ажиллуулах

```bash
git clone <repository-url>
cd <project-folder>
pnpm install
cp .env.example .env.local
```

`.env.local`-д tenant-ийн утгуудаа оруулна (доорх нь зөвхөн жишээ):

```ini
PHONE_NUMBER=00000000
SOCKET_URL=wss://signaling.example.com
CALLPRO_RTC_API_KEY=your-rtc-api-key
OUTBOUND_ROOM=your-outbound-room
INBOUND_ROOM=your-inbound-room
```

```bash
pnpm dev         # http://localhost:3000
```

## Дууны тохиргоо

Core болон Component хоёр хувилбарт дэлгэцийн баруун доод буланд **Sound settings** самбар байрлана. Уг самбараар ирж буй дуудлагын хонхны дуу болон товчлуурын дууны түвшинг тус тусад нь тохируулна. Дууны түвшинг `0` болгосноор тухайн дуу хаагдана. Үндсэн хонхны дуу SDK-д суурилагдсан бөгөөд дугаар цуглуулах товчлуур эсвэл компьютерийн гарын цифр товчийг дарахад DTMF дуу гарна.

Өөрийн хонхны дууг дараах хоёр аргаар тохируулна:

- **Аудио файл сонгох** — зөвхөн тухайн хуудас нээлттэй байх хугацаанд хүчинтэй. Файл browser дотор үлдэх бөгөөд server рүү илгээгдэхгүй.
- **Аудио URL оруулах** — сонголт дараагийн удаа хуудсыг нээхэд хадгалагдсан байна. URL нь browser-оос татах боломжтой байх шаардлагатай (ижил origin эсвэл CORS зөвшөөрөлтэй).

Дууны түвшин болон аудио URL нь browser-ийн local storage-д хадгалагдах бөгөөд Core болон Component хоёр хувилбарт адил хэрэгжинэ. Browser дуу тоглуулахыг хориглосон тохиолдолд хуудсыг нээсний дараа **Enable sounds** товчийг дарна. **Use default ringtone** товч нь SDK-ийн үндсэн хонхны дууг сэргээнэ.

Уг самбар нь зөвхөн жишээ зориулалттай. Өөрийн аппликейшнд дууг кодоор тохируулах бөгөөд тусгай UI шаардлагагүй:

```typescript
const instance = await callClient.createClient({
  // ...signaling-ийн тохиргоо
  sounds: {
    ringtoneUrl: "",     // хоосон бол SDK-ийн үндсэн хонхны дуу
    ringtoneVolume: 0.5, // 0 (хаалттай) – 1
    keypadVolume: 0.2,   // 0 (хаалттай) – 1
  },
});

instance.setSoundOptions({ ringtoneVolume: 0.8 }); // зөвхөн дамжуулсан утгуудыг өөрчилнө
await instance.enableSounds();                      // хэрэглэгч товч дарсны дараа дууг идэвхжүүлнэ
await instance.playKeypadTone("5");                 // товчлуурын DTMF дуу тоглуулна
instance.on("sound_error", (error) => console.error(error));
```

`rtc-kit-react` ашиглах тохиолдолд дууны тохиргоог `ClientProvider`-ийн `config.sounds`-аар дамжуулж, `enableSounds` болон `playKeypadTone` функцийг `useClientContext()`-оос авна. Аудио URL ачаалагдаагүй тохиолдолд SDK үндсэн хонхны дууг тоглуулж, `sound_error` event илгээнэ.

Дууны функцууд `@callpromn/rtc-sdk` 0.3.1 болон `@callpromn/rtc-kit-react` 0.2.1 хувилбараас эхлэн дэмжигдэнэ. `@callpromn/rtc-sdk` 0.3.2 хувилбараас эхлэн SDK-ийн үндсэн хонхны дуу нь уламжлалт утасны хонхны дуугаар тоглогдоно.

## Дуудлагын үеийн товчлуур (DTMF)

Дуудлага холбогдсоны дараа микрофоны товчны хажууд байрлах товчлуурын товчийг дарж тоон товчлуурыг нээнэ. Автомат хариулагчийн (IVR) цэснээс сонголт хийхэд ашиглах бөгөөд `0`–`9`, `*`, `#` товчийг дэлгэцээс эсвэл компьютерийн гараас дарна. Дарсан товч бүр дуугарч, нөгөө тал руу DTMF дохио болж илгээгдэнэ.

- **Core** — `playKeypadTone(key)` дууг тоглуулж, `sendDtmf(key)` дохиог илгээнэ.
- **Component** — дуудлагын үед `Numpad` дууг тоглуулж, дохиог өөрөө илгээнэ.

`Numpad` нь `maxLength`-д хүрсний дараа товч хүлээж авдаггүй тул дуудлагын үеийн цифрийг залгасан дугаараас тусад нь хадгална (`components/InCallControls.tsx`). Дарсан цифр дэлгэц дээр харагдах тул PIN код эсвэл картын дугаар оруулдаг аппликейшнд `NumberField`-ийг харуулахгүй байхыг зөвлөж байна.

DTMF дохио илгээх боломж нь `@callpromn/rtc-sdk` 0.3.2 болон `@callpromn/rtc-kit-react` 0.2.1-ээс хойшхи хувилбаруудад дэмжигдэнэ. Эдгээр болон өмнөх хувилбарт товчлуур зөвхөн дуугарна.

## Бүтэц

| Зам               | Тайлбар                                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------------------------- |
| `/`               | Хоёр хувилбарыг зэрэгцүүлсэн дэлгэц. Аль нэгийг сонгоход зөвхөн тэр тал signaling-тэй холбогдоно (нэг socket холболт) |
| `/core`           | Core — бие даасан хуудас                                                                                              |
| `/webcomponent`   | Component — бие даасан хуудас                                                                                         |
| `/api/rtc-config` | Тохиргоог runtime үед client рүү дамжуулдаг server route                                                              |

## Тохиргоо

Энэ төсөл орчны хувьсагчдаа **зориуд `NEXT_PUBLIC_` угтваргүй** үлдээдэг. `NEXT_PUBLIC_` хувьсагч build үед статик JS bundle дотор ордог тул `CALLPRO_RTC_API_KEY` мэт нууцыг ил гаргана. Тиймээс нууц утгуудыг зөвхөн server талд хадгалж, runtime үед server route-аар дамжуулна:

```
.env.local (server) → GET /api/rtc-config (Cache-Control: no-store) → client
```

`app/api/rtc-config/route.ts` нь `CALLPRO_RTC_API_KEY`-г signaling token болгон сольж, бусад тохиргооны хамт буцаана. API key өөрөө client рүү дамжихгүй. Аль нэг хувьсагч дутуу бол `500`, token авч чадаагүй бол `502` буцаах ба амжилттай хариуг cache-лэхгүй. Client тал (`ClientWrapper.tsx`, `CoreDialer.tsx`) энэ route-аас тохиргоогоо татна.

- Нууц утгыг **хэзээ ч** client кодод эсвэл `NEXT_PUBLIC_` хувьсагчид бичихгүй.
- Жишээ `/api/rtc-config` route нь хэрэглэгчийг шалгадаггүй. Production-д ашиглахын өмнө өөрийн нэвтрэлтийн шалгалтыг **заавал** нэмнэ. Эс бөгөөс хаягийг мэдэх хэн ч signaling token авах боломжтой.
- Production-д signaling token-ийг богино настай, session бүрд server талаас олгодог байлгаарай.

---

## 1. Core — `@callpromn/rtc-sdk`

**Файл**: `components/CoreDialer.tsx`

Тохиргоог `/api/rtc-config`-аас татаж `createClient`-д дамжуулна:

```typescript
import {
  CallClient,
  CallClientInstance,
  InboundUserData,
} from "@callpromn/rtc-sdk";

const callClient = CallClient();
const instanceRef = useRef<CallClientInstance | null>(null);

const res = await fetch("/api/rtc-config");
const serverConfig = await res.json();

const instance = await callClient.createClient({
  socketUrl: serverConfig.socketUrl,
  socketToken: serverConfig.socketToken,
  socketConnectionOptions: { transports: ["websocket"] },
  phoneNumber: serverConfig.phoneNumber,
  outboundRoom: serverConfig.outboundRoom,
  inboundRoom: serverConfig.inboundRoom,
});
```

Тохиргоо нь зөвхөн **signaling** холболтыг тодорхойлно; WebRTC media-гийн хаяг/token дуудлага бүрд signaling-аар ирдэг.

- **Event-үүд** (`instance.on(event, handler)`): `call_init` (`"incoming"`/`"outbound"`), `ringing`, `answered`, `hangup`, `busy`, `bye`. `CoreDialer` нь үндсэн 5-г (`call_init`, `answered`, `hangup`, `busy`, `bye`) боловсруулдаг.
- **Функцууд**: `createCall(to)`, `acceptCall()`, `declineCall()`, `endCall()`, `toggleMic()`, `isConnected()`, `getInboundUserData()`, `disconnect()`.
- **Цэвэрлэгээ**: `disconnect()` дуудсаны дараа instance дахин ашиглагдахгүй. Unmount эсвэл React StrictMode-ийн давхар mount үед заавал дуудна (`CoreDialer.tsx`-ийн `useEffect` cleanup-г үз).
- **UI**: `@callpromn/rtc-kit`-ийн custom element-үүд — `call-button`, `accept-button`, `decline-button`, `endcall-button`, `mic-button`, `rtc-numpad`, `rtc-number-field`, `rtc-number-delete-button`. Багцыг import хийхэд element-үүд global орчинд бүртгэгддэг (side effect) тул зөвхөн client талд динамикаар ачаална (`components/useRtcKitReady.ts`). Attribute-уудын дэлгэрэнгүйг rtc-kit README-ээс үзээрэй.

---

## 2. Component — `@callpromn/rtc-kit-react`

**Файл**: `components/WebComponentDialer.tsx`

Бүх component `ClientProvider`-ийн дотор байх ёстой. Provider нь client-ийг үүсгэж, event-ийг сонсож, төлөв болон үйлдлүүдийг context-оор дамжуулдаг. Component-ууд үйлдлээ context-оос **автоматаар** авдаг тул `createCall`/`acceptCall` зэргийг өөрөө дуудах шаардлагагүй:

```tsx
import {
  ClientProvider, useClientContext, useKeyboardDialer,
  CallButton, Numpad, NumberField,
} from "@callpromn/rtc-kit-react";

// 1. Provider-ээр бүрхэнэ (config-ийг /api/rtc-config-аас татна — components/ClientWrapper.tsx)
<ClientProvider config={config}>{children}</ClientProvider>;

// 2. Дотор нь төлөв болон үйлдлийг context-оос авна
const { isConnected, toPhoneNumber, setToPhoneNumber } = useClientContext();
useKeyboardDialer({ maxLength: 8 }); // компьютерийн гараар дугаар цуглуулах (сонголтоор)

<NumberField phoneNumber={toPhoneNumber} theme={theme} />
<Numpad phoneNumber={toPhoneNumber} onNumberClick={setToPhoneNumber} maxLength={8} theme={theme} />
<CallButton toPhoneNumber={toPhoneNumber} disabled={!isConnected || toPhoneNumber.length === 0} theme={theme} />
```

- **`useClientContext` талбарууд**: `isConnected`, `isIncomingCall`, `isOutboundCall`, `isCallActive`, `isMicOn`, `inboundUserData`, `toPhoneNumber`, `setToPhoneNumber`, `checkConnectionStatus`.
- **Component-ууд**: `CallButton`, `AcceptButton`, `DeclineButton`, `EndButton`, `MicButton`, `Numpad`, `NumberField`, `NumberDeleteButton`. Бүгд `theme` prop дэмждэг; компьютерийн гараар дугаар цуглуулахдаа `useKeyboardDialer` hook-ийг ашиглана.

---

## Харьцуулалт

| Шалгуур                     | Core (`rtc-sdk`)               | Components (`rtc-kit-react`)    |
| --------------------------- | ------------------------------ | ------------------------------- |
| Event ба төлөвийн удирдлага | Өөрөө бичнэ                    | `ClientProvider` автоматаар     |
| UI                          | Web component эсвэл өөрийн UI  | Бэлэн React component           |
| Уян хатан байдал            | Бүрэн хяналт                   | Стандарт хэрэглээнд хангалттай  |
| Кодын хэмжээ                | Их                             | Бага                            |
| Тохирох хэрэглээ            | Custom UX, framework-гүй орчин | React төсөлд хурдан нэвтрүүлэлт |

## Түгээмэл асуудлууд

| Асуудал                       | Шалгах зүйл                                                                             |
| ----------------------------- | --------------------------------------------------------------------------------------- |
| Холболт үүсэхгүй (🔴)         | `.env.local` бөглөгдсөн эсэх; `/api/rtc-config` хариу өгч буй эсэх (DevTools → Network) |
| `useClientContext` алдаа өгөх | Component `ClientProvider`-ийн дотор байгаа эсэх                                        |
| Web component харагдахгүй     | `@callpromn/rtc-kit` client талд import хийгдсэн эсэх (`useRtcKitReady`)                |
| Микрофон ажиллахгүй           | Browser-ийн mic permission; `https://` эсвэл `localhost` шаардлагатай                   |
