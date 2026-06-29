# BLACKWOLF V3.5 — Pasted Code Patch + Modular CSS

เวอร์ชันนี้แก้จากไฟล์ `Pasted code.html` โดยตรง และนำ Calculation Engine / Run History / Executive Report / Settings จากชุด BLACKWOLF เดิมมาเชื่อมให้ครบ

## วิธีเปิดที่แนะนำ

1. แตกไฟล์ ZIP
2. ดับเบิลคลิก `START_LOCAL_WEB.bat`
3. ระบบจะเปิดที่ `http://127.0.0.1:8765`

เปิด `index.html` โดยตรงได้เช่นกัน โดยระบบมี Embedded Worker สำรอง แต่การเปิดผ่าน Local Web Server หรือ GitHub Pages จะเสถียรกว่าสำหรับไฟล์ขนาดใหญ่

## โครงสร้าง CSS ที่แยกแล้ว

- `styles.css` — ไฟล์รวมที่ import CSS ทุกโมดูล
- `css/base.css` — variables, reset, layout หลัก
- `css/components.css` — ปุ่ม, upload, workbook preview, dashboard
- `css/report.css` — Executive Report Viewer
- `css/history.css` — Run History และ countdown 4 วัน
- `css/settings.css` — Settings & System Information และ LINE support
- `css/overlays.css` — Guide modal, confirm modal, dark-mode compatibility
- `css/professional.css` — งานตกแต่ง Professional UI
- `css/responsive.css` — Tablet / mobile responsive
- `css/print.css` — Print / Save PDF

## การแก้อาการค้าง

- Background Web Worker เมื่อเปิดผ่าน HTTP / GitHub Pages
- Embedded Worker bundle เมื่อเปิด `index.html` โดยตรง
- Main-thread fallback พร้อม UI yielding กรณี Worker ใช้งานไม่ได้จริง
- จำกัด DOM log และ Preview เพื่อลด Memory
- Excel Output ยังคงสร้างข้อมูลครบ ไม่ได้จำกัดตาม Preview บนหน้าเว็บ

## ส่วนที่แก้จากโค้ดที่แนบ

- คืน `globalStatus` และ `currentRunLabel` ที่ JavaScript ต้องใช้
- แก้ปุ่ม LINE จาก anchor ว่างให้เปิดกลุ่มได้จริง
- แยกปุ่ม LINE, วิธีใช้งานแบบภาพ และดาวน์โหลด PDF
- เพิ่ม runtime advisory banner
- ปรับเวอร์ชันเป็น V3.5 Professional
- คง Auto-Mail 7.2, Run History, Executive Report, Settings, Live Date/Time และ Guide
