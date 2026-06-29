(function(global){
'use strict';
const DB_NAME='blackwolf-v33';
const DB_VERSION=1;
const STORE='runs';
let dbPromise;
function open(){
  if(dbPromise)return dbPromise;
  dbPromise=new Promise((resolve,reject)=>{
    if(!('indexedDB' in global)){reject(new Error('IndexedDB ไม่พร้อมใช้งาน'));return;}
    const req=indexedDB.open(DB_NAME,DB_VERSION);
    req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(STORE)){const store=db.createObjectStore(STORE,{keyPath:'id'});store.createIndex('createdAt','createdAt');store.createIndex('expiresAt','expiresAt');}};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error||new Error('เปิด Local Archive ไม่สำเร็จ'));
  });
  return dbPromise;
}
async function transact(mode,fn){const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,mode),store=tx.objectStore(STORE);let value;try{value=fn(store,tx);}catch(e){reject(e);return;}tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error||new Error('IndexedDB transaction failed'));tx.onabort=()=>reject(tx.error||new Error('IndexedDB transaction aborted'));});}
async function put(record){return transact('readwrite',store=>store.put(record));}
async function get(id){const db=await open();return new Promise((resolve,reject)=>{const req=db.transaction(STORE,'readonly').objectStore(STORE).get(id);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);});}
async function list(){const db=await open();return new Promise((resolve,reject)=>{const req=db.transaction(STORE,'readonly').objectStore(STORE).getAll();req.onsuccess=()=>resolve((req.result||[]).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)));req.onerror=()=>reject(req.error);});}
async function remove(id){return transact('readwrite',store=>store.delete(id));}
async function clear(){return transact('readwrite',store=>store.clear());}
async function pruneExpired(now=Date.now()){const rows=await list();const expired=rows.filter(r=>new Date(r.expiresAt).getTime()<=now);for(const row of expired)await remove(row.id);return expired.length;}
async function count(){const db=await open();return new Promise((resolve,reject)=>{const req=db.transaction(STORE,'readonly').objectStore(STORE).count();req.onsuccess=()=>resolve(req.result||0);req.onerror=()=>reject(req.error);});}
async function storageInfo(){let estimate={usage:0,quota:0},persisted=false;if(navigator.storage?.estimate)estimate=await navigator.storage.estimate();if(navigator.storage?.persisted)persisted=await navigator.storage.persisted();return{usage:estimate.usage||0,quota:estimate.quota||0,persisted};}
async function requestPersistent(){if(!navigator.storage?.persist)return false;return navigator.storage.persist();}
global.BlackwolfDB={open,put,get,list,remove,clear,pruneExpired,count,storageInfo,requestPersistent};
})(window);
