import React from 'react';
export default function PersonNameFields({value={},onChange,prefix='',disabled=false}){
 return <><label>{prefix}First Name<input required maxLength={60} autoComplete="given-name" disabled={disabled} value={value.first_name||''} onChange={e=>onChange({...value,first_name:e.target.value})}/></label><label>{prefix}Last Name<input required maxLength={60} autoComplete="family-name" disabled={disabled} value={value.last_name||''} onChange={e=>onChange({...value,last_name:e.target.value})}/></label></>;
}

