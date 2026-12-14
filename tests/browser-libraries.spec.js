const {test,expect}=require('@playwright/test');
test('whiteboard receives the patched PDF engine and diagram sanitizer',async({page})=>{
 await page.goto('/app/whiteboard.html');
 await expect.poll(()=>page.evaluate(()=>window.pdfjsLib?.version)).toBe('6.5.438');
 const result=await page.evaluate(async()=>{
  mermaid.initialize({startOnLoad:false,securityLevel:'strict'});
  return (await mermaid.render('security-diagram','flowchart LR; A[Start] --> B[Done]; click A href "javascript:alert(1)"')).svg;
 });
 expect(result).toContain('<svg');expect(result).not.toMatch(/(?:href|xlink:href)=["']javascript:/i);
});
