# AMD Stock API (NestJS + TypeScript)

API ดึงข้อมูลหุ้น **AMD (Advanced Micro Devices)** จาก Yahoo Finance
งานกลุ่มวิชา 01418471 Software Design and Development

ลิงก์: https://stock-price-api-rust.vercel.app

## ฟีเจอร์ (5 ฟีเจอร์ = 5 คน)

| # | ฟีเจอร์ | Endpoint | ทำอะไร |
|---|---|---|---|
| 1 | AMD Overview | `GET /` | เปิดลิงก์แล้วเห็นราคา AMD, สรุป 30 วัน และข่าวล่าสุด 3 ข่าวทันที |
| 2 | Live Quote | `GET /quote` | ราคาล่าสุด, เปลี่ยนแปลง (%), เปิด, สูง/ต่ำของวัน, volume, สูง/ต่ำ 52 สัปดาห์ |
| 3 | Price History & Trend | `GET /history?range=1y&interval=1wk` | ราคาย้อนหลัง + สรุป (เปลี่ยนแปลง %, สูงสุด, ต่ำสุด, volume เฉลี่ย) |
| 4 | Competitor Comparison | `GET /compare?range=1mo` | เทียบ AMD กับ NVDA, INTC, QCOM, TSM แล้วจัดอันดับตาม % เปลี่ยนแปลง |
| 5 | AMD News | `GET /news?count=10` | ข่าวล่าสุดที่เกี่ยวกับ AMD |

ตัวเสริม: `GET /quotes?symbols=AMD,NVDA,INTC` (หลายตัวพร้อมกัน), `GET /search?q=advanced micro` (ค้นหา symbol)
ไม่ใส่ `symbol` / `q` ระบบใช้ AMD ให้เอง แต่ใส่ตัวอื่นได้ เช่น `/quote?symbol=NVDA`

- `range`: 1d, 5d, 1mo, 3mo, 6mo, ytd, 1y, 2y, 5y, 10y, max (ค่าเริ่มต้น 1mo)
- `interval`: 5m, 15m, 30m, 1h (ใช้ได้กับ range 1d / 5d / 1mo), 1d, 1wk, 1mo
- `/compare?symbols=NVDA,INTC` เลือกคู่แข่งเองได้ (สูงสุด 9 ตัว)

## โครงสร้าง
```
src/
  main.ts                       เริ่มแอป
  app.module.ts                 รวม module
  app.controller.ts             GET / (AMD Overview)
  stock/
    stock.module.ts
    stock.controller.ts         รับ request (/quote, /quotes, /history, /compare, /search, /news)
    stock.service.ts            logic ทั้งหมด
    yahoo-finance.client.ts     เรียก Yahoo Finance
    stock.types.ts              type ของข้อมูล
    stock.service.spec.ts       unit test
test/app.e2e-spec.ts            e2e test
```

## รัน
```bash
npm install
npm run start:dev     # http://localhost:3000
npm test              # unit test
npm run test:e2e      # e2e test
```
