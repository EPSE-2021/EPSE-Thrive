export function consentAge(birthDate,today=new Date()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(birthDate||''))return null;
 const [year,month,day]=birthDate.split('-').map(Number),born=new Date(year,month-1,day);
 if(born.getFullYear()!==year||born.getMonth()!==month-1||born.getDate()!==day||born>today)return null;
 const age=today.getFullYear()-year-((today.getMonth()+1<month||(today.getMonth()+1===month&&today.getDate()<day))?1:0);
 return age>=0&&age<=120?age:null;
}
export function consentView(path,age){
 if(['parent','staff','organization'].includes(path))return 'full';
 return age===null||age<18?'child':'full';
}

