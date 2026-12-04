const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function consentPrintHtml({title,body,metadata=[]}){
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escape(title)}</title><style>body{font:12pt/1.6 Georgia,serif;color:#111;margin:24mm}h1{font-size:20pt}p{white-space:pre-wrap;overflow-wrap:anywhere}.metadata{font:10pt/1.5 sans-serif;border-bottom:1px solid #aaa;padding-bottom:12pt}@page{margin:18mm}@media print{body{margin:0}}</style></head><body><h1>${escape(title)}</h1><div class="metadata">${metadata.map(line=>`<p>${escape(line)}</p>`).join('')}</div><p>${escape(body)}</p></body></html>`;
}
export function printConsent(document){
 const frame=window.document.createElement('iframe');
 frame.title='Selected consent print document';
 frame.style.cssText='position:fixed;width:1px;height:1px;bottom:0;right:0;border:0;';
 frame.onload=()=>{
  const target=frame.contentWindow;
  target.addEventListener('afterprint',()=>frame.remove(),{once:true});
  try{target.focus();target.print();}catch{frame.remove();window.alert('Printing could not open. Please try again using your browser's print settings.');}
 };
 frame.srcdoc=consentPrintHtml(document);
 window.document.body.appendChild(frame);
}

