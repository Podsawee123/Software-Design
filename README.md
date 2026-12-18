# Stock Price API (NestJS + TypeScript)

API ดึงราคาหุ้นจาก Yahoo Finance สำหรับวิชา 01418471 Software Design and Development

ลิงก์: https://stock-price-api-rust.vercel.app

| Endpoint | ทำอะไร | Use case |
|---|---|---|
| `GET /quote?symbol=AAPL` | ราคาล่าสุด | Get Stock Quote |
| `GET /history?symbol=AAPL&range=1mo` | ราคาย้อนหลัง (range: 5d, 1mo, 3mo, 6mo, 1y, 5y) | Get Price History (+ Choose Time Range) |
| `GET /search?q=apple` | ค้นหา symbol | Search Stock Symbol |

หุ้นไทยใส่ `.BK` เช่น `/quote?symbol=PTT.BK`

## โครงสร้าง
```
src/
  main.ts                       เริ่มแอป
  app.module.ts                 รวม module
  app.controller.ts             GET / รายการ endpoint
  stock/
    stock.module.ts
    stock.controller.ts         รับ request (/quote, /history, /search)
    stock.service.ts            logic: Validate Symbol, Choose Time Range, แปลงข้อมูล
    yahoo-finance.client.ts     เรียก Yahoo Finance (Fetch Market Data)
    stock.types.ts              type ของข้อมูล
    stock.service.spec.ts       unit test
test/app.e2e-spec.ts            e2e test
```

## รัน
```bash
npm install
npm run start:dev     # http://localhost:3000/quote?symbol=AAPL
npm test              # unit test
npm run test:e2e      # e2e test
```

## Deploy
```bash
vercel --prod
```
