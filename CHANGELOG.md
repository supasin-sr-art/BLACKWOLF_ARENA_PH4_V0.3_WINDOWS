# Changelog

## V3.3.0 — Complete Browser Web

- คืนช่อง Auto-Mail 7.2 พร้อม validation รูปแบบ `ลำดับ.ProposalID:Policy:Group`
- เพิ่ม Run History บน IndexedDB พร้อมเปิดดูย้อนหลัง ดาวน์โหลด ลบ และ Auto Cleanup 4 วัน
- เพิ่มเวลานับถอยหลังราย Run
- เพิ่ม Management View / Executive Report Viewer
- เพิ่ม Print / Save PDF และ Export Report PNG
- เพิ่ม Settings & System Information
- เพิ่มภาษาไทย/English และธีม Light/Dark
- เพิ่มเวลาปัจจุบัน วัน เดือน ปี บน Top Bar
- เพิ่มปุ่มวิธีใช้งานและภาพคู่มือมุมขวาบน
- เพิ่มคู่มือ PDF ภายใน Package
- ย้ายการอ่าน XLSX และ Calculation ไป Background Web Worker
- ใช้ Transferable ArrayBuffer ลด Memory Copy สำหรับไฟล์ขนาดใหญ่
- จำกัดจำนวน Row ที่ Render บนหน้าเว็บ ลดอาการค้างจาก DOM จำนวนมาก
- คง Work Package แบบรวมจุดเดียว และ Combined XLSX ไฟล์เดียว
- เพิ่ม Launcher `START_LOCAL_WEB.bat` แบบ Local HTTP Server เพื่อให้ Worker/IndexedDB ทำงานครบ

## V3.2.0 — Template Unified Web

- รวมหน้าโหลดไฟล์เป็น Work Package จุดเดียว
- รวม Output เป็น XLSX ไฟล์เดียว
- ปรับ Sheet names, order, column layout และ Report colors ตาม V.2.5.3
- เพิ่ม Excel-like Workbook Preview พร้อม Sheet Tabs
- อ่าน SM และ Black List จาก Master อัตโนมัติเมื่อไม่ได้แนบไฟล์ Optional
- รวม ETL จาก ISSUE workbook และ ETL text
- เพิ่ม `_Audit` แบบ Hidden Sheet
