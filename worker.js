'use strict';
importScripts('vendor/xlsx-js-style.min.js','engine.js');
let cachedWorkbooks={};
let cachedFiles={};
function reply(id,type,payload,transfer){postMessage({id,type,...payload},transfer||[]);}
self.onmessage=async event=>{
  const msg=event.data||{},id=msg.id;
  try{
    if(msg.type==='ping'){reply(id,'done',{result:{ok:true}});return;}
    if(msg.type==='reset'){cachedWorkbooks={};cachedFiles={};reply(id,'done',{result:{ok:true}});return;}
    if(msg.type==='load-file'){
      const f=msg.file;
      if(!f?.role||!f?.name||!f?.buffer)throw new Error('ข้อมูลไฟล์สำหรับ Worker ไม่ครบ');
      reply(id,'progress',{progress:{pct:10,message:`กำลังอ่าน ${f.name} ใน Background Worker`}});
      const pseudo={name:f.name,arrayBuffer:async()=>f.buffer};
      cachedFiles[f.role]={name:f.name};
      cachedWorkbooks[f.role]=await self.BlackwolfEngine.readWorkbook(pseudo);
      reply(id,'progress',{progress:{pct:100,message:`อ่าน ${f.name} สำเร็จ`}});
      reply(id,'done',{result:{role:f.role,name:f.name}});
      return;
    }
    if(msg.type==='validate'){
      reply(id,'progress',{progress:{pct:78,message:'กำลังตรวจโครงสร้าง Sheet และ Header'}});
      const result=await self.BlackwolfEngine.preflight(cachedWorkbooks,cachedFiles,msg.etlText||'');
      reply(id,'done',{result});
      return;
    }
    if(msg.type==='preflight'){
      cachedWorkbooks={};cachedFiles={};
      const files=msg.files||[];
      for(let i=0;i<files.length;i++){
        const f=files[i];
        reply(id,'progress',{progress:{pct:Math.round(5+(i/Math.max(1,files.length))*65),message:`กำลังอ่าน ${f.name} ใน Background Worker`}});
        const pseudo={name:f.name,arrayBuffer:async()=>f.buffer};
        cachedFiles[f.role]={name:f.name};
        cachedWorkbooks[f.role]=await self.BlackwolfEngine.readWorkbook(pseudo);
        await new Promise(r=>setTimeout(r,0));
      }
      reply(id,'progress',{progress:{pct:78,message:'กำลังตรวจโครงสร้าง Sheet และ Header'}});
      const result=await self.BlackwolfEngine.preflight(cachedWorkbooks,cachedFiles,msg.etlText||'');
      reply(id,'done',{result});
      return;
    }
    if(msg.type==='run'){
      if(!cachedWorkbooks.master)throw new Error('ยังไม่มี Workbook Cache กรุณากดตรวจสอบไฟล์อีกครั้ง');
      const result=await self.BlackwolfEngine.run({workbooks:cachedWorkbooks,etlText:msg.etlText||'',today:new Date(msg.today||Date.now()),onProgress:(pct,message)=>reply(id,'progress',{progress:{pct,message}})});
      const buffer=await result.outputs.combined.arrayBuffer();
      const previewLimit=2000;
      const rows=(result.rows||[]).slice(0,previewLimit);
      const summary={...result.summary,WebPreviewRows:rows.length,WebPreviewTruncated:(result.rows||[]).length>previewLimit};
      const safe={runId:result.runId,summary,rows,context:{smIds:(result.context.smIds||[]).slice(0,previewLimit),blIds:(result.context.blIds||[]).slice(0,previewLimit)},workbookBuffer:buffer};
      reply(id,'done',{result:safe},[buffer]);
      return;
    }
    throw new Error(`Unknown worker command: ${msg.type}`);
  }catch(error){reply(id,'error',{error:{message:error?.message||String(error),stack:error?.stack||''}});}
};
