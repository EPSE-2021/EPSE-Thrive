import React,{useEffect,useState} from 'react';
export default function AuthorizationDraftPicker({request,value,onChange,capacity='self',jurisdiction='',individualId,relationshipId}){
 const [rows,setRows]=useState([]),[error,setError]=useState(''),[loaded,setLoaded]=useState(false);
 const load=()=>request('me/consent/authorization-drafts').then(r=>{setRows(r);setLoaded(true);setError('');}).catch(e=>setError(e.message));
 useEffect(()=>{load();},[request]);
 const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 const eligible=rows.filter(r=>r.details.signer_capacity===capacity&&(capacity!=='guardian'||(r.details.represented_individual_id===individualId&&r.details.relationship_id===relationshipId))&&r.details.expires_on>today&&(!jurisdiction||r.details.jurisdiction===jurisdiction));
 const selected=eligible.find(r=>r.id===value);
 useEffect(()=>{if(loaded&&value&&!error&&!eligible.some(r=>r.id===value))onChange('');},[loaded,rows,capacity,jurisdiction,individualId,relationshipId,value,error]);
 return <div><label>Completed authorization draft<select required value={value||''} onChange={e=>onChange(e.target.value)}><option value="">Select your completed draft</option>{eligible.map(r=><option key={r.id} value={r.id}>{r.details.person_name}  {r.details.recipient} � expires {r.details.expires_on}</option>)}</select></label><button type="button" onClick={load}>Refresh authorization drafts</button>{error&&<p role="alert">{error}</p>}<p>Only unexpired drafts for this signing capacity and selected jurisdiction appear. Verify the named person before signing.</p>{selected&&<article><p><strong>Information:</strong> {selected.details.information}</p><p><strong>Purpose:</strong> {selected.details.purpose}</p><p><strong>Disclosing party:</strong> {selected.details.disclosing_party}</p><p><strong>Authority:</strong> {selected.details.authority_description}</p><p>{selected.details.direction} � {selected.details.jurisdiction}</p></article>}</div>;
}

