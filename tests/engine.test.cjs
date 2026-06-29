const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const path = require('path');

const root = path.resolve(__dirname, '..');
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
};
context.window = context;
context.self = context;
context.globalThis = context;
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'vendor/xlsx-js-style.min.js'), 'utf8'), context, { filename: 'xlsx-js-style.min.js' });
vm.runInContext(fs.readFileSync(path.join(root, 'engine.js'), 'utf8'), context, { filename: 'engine.js' });
const XLSX = context.XLSX;
const BlackwolfEngine = context.BlackwolfEngine;

function wb(sheets) {
  const w = XLSX.utils.book_new();
  for (const [name, aoa] of Object.entries(sheets)) {
    XLSX.utils.book_append_sheet(w, XLSX.utils.aoa_to_sheet(aoa, { cellDates: true }), name);
  }
  return w;
}

const dailyHeaders = ['AgencyCode','Mticode','AgencyName','RequestCode','employeeName','alienCode','alienNameEn','CertificateNo','TotalPremium','ProposalID','CreateDate','Status','EPropID','Discount'];
const workbooks = {
  master: wb({ Data: [['ProposalID','CreateDate'],['6999',new Date(2026,5,27)]] }),
  issue: wb({
    Data: [['x']],
    Check: [['Check P-ID','ออกกรมธรรม์'],['7001','ออกกรมธรรม์']],
    ETL: [['No','Prop - ID','Policy','Group'],[1,'7005','HP000005','HLABOR']],
  }),
  daily: wb({ Data: [dailyHeaders,
    ['A1','M1','Agency One','R1','Employee','AL1','Alien','HP123456001',1000,'7001',new Date(2026,5,27),'เสร็จสมบูรณ์','E1','0'],
    ['A2','M2','Agency Two','R2','Employee2','AL2','Alien2','HP123457002',2000,'7002',new Date(2026,5,28),'เสร็จสมบูรณ์','E2','0'],
    ['A3','M3','Agency Three','R3','Employee3','AL3','Alien3','HP123458003',3000,'7003',new Date(2026,5,28),'เสร็จสมบูรณ์','E3','0'],
    ['A4','M4','Agency Four','R4','Employee4','AL4','Alien4','HP123459004',4000,'7004',new Date(2026,5,28),'ยกเลิก','E4','0'],
    ['A5','M5','Agency Five','R5','Employee5','AL5','Alien5','HP123460005',5000,'7005',new Date(2026,5,28),'เสร็จสมบูรณ์','E5','0'],
  ]}),
  m190: wb({ 'Policy Detail': [['Prop Id'],['7999']] }),
  sm: wb({ SM: [['CPROP_ID'],['7002']] }),
  blacklist: wb({ BL: [['CPROP_ID'],['7003']] }),
};

(async () => {
  const files = {
    master: { name: 'เช็คกรมธรรม์ต่างด้าวที่ยังไม่ออก.xlsx' },
    issue: { name: 'เช็คสถานะ ISSUE.xlsx' },
    daily: { name: 'Daily Report.xlsx' },
    m190: { name: 'M190.xlsx' },
    sm: { name: 'SM.xlsx' },
    blacklist: { name: 'Blacklist.xlsx' },
  };
  const pf = await BlackwolfEngine.preflight(workbooks, files, '1.7005:HP000005:HLABOR');
  assert.equal(pf.ok, true);
  const result = await BlackwolfEngine.run({ workbooks, etlText: '', today: new Date(2026,5,29) });
  assert.equal(result.summary.ReportRowsAfterDateStatusFilter, 4);
  assert.equal(result.summary.IssuedRowsRemoved, 2);
  assert.equal(result.summary.TotalRows, 2);
  assert.equal(result.summary.IncompletePolicies, 1);
  assert.equal(result.summary.BlacklistPolicies, 1);
  assert.equal(result.summary.TotalPremium, 5000);
  assert.ok(result.outputs.combined.size > 4000);

  const ab = await result.outputs.combined.arrayBuffer();
  const out = XLSX.read(ab, { type: 'array', cellDates: true, cellStyles: true });
  assert.deepEqual(Array.from(out.SheetNames.slice(0, 6)), ['Data','ข้อมูลไม่สมบูรณ์','Black List','PV ','PV final','Report']);
  assert.equal(out.Sheets.Data.A1.v, 'AgencyCode');
  assert.equal(out.Sheets.Data.W1.v, 'ระยะเวลายังไม่ออกกรมธรรม์');
  assert.equal(out.Sheets.Report.A1.v, 'สถานะไม่ ISSUE.');
  assert.equal(out.Sheets.Report.C2.v, 5000);
  console.log('PASS engine.test.cjs', result.summary.RunId, Array.from(out.SheetNames));
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
