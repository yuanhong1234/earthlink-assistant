const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function fixture() {
  const values = { TELEGRAM_BOT_TOKEN:'secret', AUTHORIZED_TELEGRAM_USER_ID:'123', SPREADSHEET_ID:'sheet' };
  const sheets = {};
  const state = { released:0, locked:false, sends:0, updates:[], failSend:false, logs:[] };
  function sheet() {
    const rows = [];
    return { rows, getLastRow:()=>rows.length, getLastColumn:()=>Math.max(0,...rows.map(r=>r.length)),
      getRange(row,col,count=1,width=1) { return {
        getValues:()=>Array.from({length:count},(_,i)=>Array.from({length:width},(_,j)=>(rows[row-1+i]||[])[col-1+j] ?? '')),
        getValue:()=> (rows[row-1]||[])[col-1] ?? '',
        setValues(data) { data.forEach((r,i)=>{rows[row-1+i] ||= []; r.forEach((v,j)=>{rows[row-1+i][col-1+j]=v})}) }
      }}, appendRow(row){rows.push(row)} };
  }
  const book = { getSheetByName:n=>sheets[n]||null, insertSheet(n){return sheets[n]=sheet()} };
  const props = {getProperty:k=>values[k]||null,setProperty(k,v){values[k]=v}};
  const context = vm.createContext({console:{log:x=>state.logs.push(x)}, PropertiesService:{getScriptProperties:()=>props},
    SpreadsheetApp:{openById:()=>book,flush(){}}, LockService:{getScriptLock:()=>({tryLock:()=>!state.locked,releaseLock(){state.released++}})},
    UrlFetchApp:{fetch(url,opts){const method=url.split('/').pop(); if(method==='sendMessage'){state.sends++;if(state.failSend) throw Error('secret failure');} return {getResponseCode:()=>200,getContentText:()=>JSON.stringify({ok:true,result:method==='getUpdates'?state.updates:true})}}}});
  for(const f of ['Config','Core','Database','Telegram','Main']) vm.runInContext(fs.readFileSync(`src/${f}.js`,'utf8'),context);
  return {context,values,sheets,state};
}
const message = (id,who=123,type='private')=>({update_id:id,message:{from:{id:who},chat:{id:who,type},text:'/ping'}});
test('missing configuration denies polling and releases lock',()=>{const f=fixture();delete f.values.AUTHORIZED_TELEGRAM_USER_ID;assert.throws(()=>f.context.pollTelegram());assert.equal(f.state.sends,0);assert.equal(f.state.released,1)});
test('initialization is idempotent and preserves records',()=>{const f=fixture();f.context.initializeDatabase();f.sheets.Portfolios.appendRow(['uuid','Existing','date']);f.context.initializeDatabase();assert.equal(f.sheets.Portfolios.rows.length,2);assert.equal(f.sheets.Portfolios.rows[1][1],'Existing');assert.equal(f.state.released,2)});
test('initialization rejects mismatched headers without overwriting',()=>{const f=fixture();f.context.initializeDatabase();f.sheets.Users.rows[0][0]='bad';assert.throws(()=>f.context.initializeDatabase(),/Schema mismatch/);assert.equal(f.sheets.Users.rows[0][0],'bad');assert.equal(f.state.released,2)});
test('unauthorized and group updates are recorded without sending',()=>{const f=fixture();f.context.initializeDatabase();f.state.updates=[message(1,456),message(2,123,'group')];f.context.pollTelegram();assert.equal(f.state.sends,0);assert.equal(f.sheets.ProcessedUpdates.rows.length,3);assert.equal(f.values.TELEGRAM_UPDATE_OFFSET,'3')});
test('duplicate updates do not resend and offset persists',()=>{const f=fixture();f.context.initializeDatabase();f.state.updates=[message(1),message(1)];f.context.pollTelegram();assert.equal(f.state.sends,1);assert.equal(f.sheets.ProcessedUpdates.rows.length,2);assert.equal(f.values.TELEGRAM_UPDATE_OFFSET,'2')});
test('failed send leaves update unrecorded for retry without exposing error',()=>{const f=fixture();f.context.initializeDatabase();f.state.updates=[message(1)];f.state.failSend=true;assert.throws(()=>f.context.pollTelegram(),/Polling failed/);assert.equal(f.sheets.ProcessedUpdates.rows.length,1);assert.equal(f.values.TELEGRAM_UPDATE_OFFSET,undefined);assert.equal(f.state.released,2);assert.equal(f.state.logs.join(' ').includes('secret'),false);f.state.failSend=false;f.context.pollTelegram();assert.equal(f.values.TELEGRAM_UPDATE_OFFSET,'2')});
test('malformed or out-of-order updates fail without advancing past them',()=>{const f=fixture();f.context.initializeDatabase();f.state.updates=[message(2),message(1)];assert.throws(()=>f.context.pollTelegram());assert.equal(f.values.TELEGRAM_UPDATE_OFFSET,undefined);f.state.updates=[null];assert.throws(()=>f.context.pollTelegram());assert.equal(f.values.TELEGRAM_UPDATE_OFFSET,undefined)});
test('lock contention does not execute or release an unowned lock',()=>{const f=fixture();f.state.locked=true;f.context.pollTelegram();assert.equal(f.state.sends,0);assert.equal(f.state.released,0)});
