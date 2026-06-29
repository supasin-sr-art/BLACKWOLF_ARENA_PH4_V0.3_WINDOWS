const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const path = require('path');
const root = path.resolve(__dirname, '..');
const pending = new Map();
const context = {
  console,
  Blob,
  ArrayBuffer,
  Uint8Array,
  Date,
  TextDecoder,
  TextEncoder,
  setTimeout,
  clearTimeout,
  postMessage(message) {
    const wait = pending.get(message.id);
    if (!wait) return;
    if (message.type === 'progress') return;
    pending.delete(message.id);
    if (message.type === 'done') wait.resolve(message.result);
    else wait.reject(new Error(message.error?.message || 'Worker error'));
  },
};
context.self = context;
context.window = context;
context.globalThis = context;
context.importScripts = (...names) => {
  for (const name of names) {
    vm.runInContext(fs.readFileSync(path.join(root, name), 'utf8'), context, { filename: name });
  }
};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'worker.js'), 'utf8'), context, { filename: 'worker.js' });
const XLSX = context.XLSX;
let seq = 0;
function request(type, payload = {}) {
  return new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    Promise.resolve(context.self.onmessage({ data: { id, type, ...payload } })).catch(reject);
  });
}
function fileBuffer(sheets) {
  const wb = XLSX.utils.book_new();
  for (const [name, aoa] of Object.entries(sheets)) {
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa, { cellDates: true }), name);
  }
  return XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
}
(async () => {
  await request('ping');
  await request('reset');
  const headers = ['AgencyCode','Mticode','AgencyName','RequestCode','employeeName','alienCode','alienNameEn','CertificateNo','TotalPremium','ProposalID','CreateDate','Status','EPropID','Discount'];
  const files = [
    ['master','Master.xlsx',fileBuffer({ Data: [['ProposalID','CreateDate'],['6999',new Date(2026,5,27)]] })],
    ['issue','เช็คสถานะ ISSUE.xlsx',fileBuffer({ Data: [['x']], Check: [['Check P-ID','ออกกรมธรรม์']], ETL: [['No','Prop - ID','Policy','Group']] })],
    ['daily','Daily Report.xlsx',fileBuffer({ Data: [headers,['A1','M1','Agency','R1','Emp','AL1','Alien','HP123456001',1000,'7001',new Date(2026,5,28),'เสร็จสมบูรณ์','E1','0']] })],
    ['m190','M190.xlsx',fileBuffer({ 'Policy Detail': [['Prop Id'],['7999']] })],
  ];
  for (const [role,name,buffer] of files) await request('load-file', { file: { role, name, buffer } });
  const pf = await request('validate', { etlText: '1.7998:HP000001:HLABOR' });
  assert.equal(pf.ok, true);
  const result = await request('run', { etlText: '', today: new Date(2026,5,29).toISOString() });
  assert.ok(result.workbookBuffer instanceof ArrayBuffer);
  assert.equal(result.summary.WebPreviewRows, 1);
  assert.equal(result.summary.WebPreviewTruncated, false);
  assert.equal(result.rows.length, 1);
  console.log('PASS worker.test.cjs', result.runId, result.workbookBuffer.byteLength);
})().catch(error => { console.error(error); process.exit(1); });
