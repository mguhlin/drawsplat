const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {createRequire}=require('node:module');
const requireGrid=createRequire(path.resolve(__dirname,'../splatworks/gridsplat/package.json'));
const ExcelJS=requireGrid('exceljs');
const JSZip=requireGrid('jszip');
const unzipper=requireGrid('unzipper');
const {Readable}=require('node:stream');

test('patched spreadsheet dependencies retain normal and streaming XLSX interchange',async()=>{
 const workbook=new ExcelJS.Workbook();const sheet=workbook.addWorksheet('Evidence');
 sheet.addRow(['Learning evidence',3]);sheet.addRow(['Total',{formula:'B1*2',result:6}]);sheet.mergeCells('A3:B3');sheet.getCell('A3').value='Merged explanation';
 const bytes=await workbook.xlsx.writeBuffer();const reopened=new ExcelJS.Workbook();await reopened.xlsx.load(bytes);
 assert.equal(reopened.worksheets[0].getCell('B2').value.formula,'B1*2');assert.equal(reopened.worksheets[0].getCell('B3').master.address,'A3');
 const stream=new ExcelJS.stream.xlsx.WorkbookWriter({useStyles:true});const output=stream.stream;
 stream.addWorksheet('Stream').addRow(['Preserved',42]).commit();await stream.commit();
 const restored=new ExcelJS.Workbook();await restored.xlsx.load(output.read());assert.equal(restored.worksheets[0].getCell('B1').value,42);
});

test('patched ZIP extraction cannot write to a sibling directory sharing the target prefix',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'grid-zip-boundary-'));const destination=path.join(root,'safe');
 try{
  const zip=new JSZip();zip.file('../safe-escape/payload.txt','must not escape');zip.file('allowed.txt','safe');
  const bytes=await zip.generateAsync({type:'nodebuffer'});
  try{await Readable.from([bytes]).pipe(unzipper.Extract({path:destination})).promise();}catch{}
  await assert.rejects(fs.access(path.join(root,'safe-escape','payload.txt')));
 }finally{await fs.rm(root,{recursive:true,force:true});}
});
