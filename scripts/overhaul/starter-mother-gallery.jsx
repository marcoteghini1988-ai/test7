import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import StarterMotherCard from '../../src/overhaul/StarterMotherCard.jsx';
import {STARTER_MOTHERS} from '../../src/overhaul/starterMotherData.js';
function Gallery(){
 const [locale,setLocale]=useState('en'),[selected,setSelected]=useState('S01');
 return <main><h1>Three starter Mothers · Common</h1><div><button onClick={()=>setLocale('en')}>EN</button><button onClick={()=>setLocale('it')}>IT</button></div>
 <div className="mobile">{STARTER_MOTHERS.map(m=><button key={m.id} onClick={()=>setSelected(m.id)}>{m.id}</button>)}</div>
 <div className="grid">{STARTER_MOTHERS.map(m=><article key={m.id} className={selected===m.id?'chosen':''}><StarterMotherCard id={m.id} locale={locale}/></article>)}</div></main>;
}
createRoot(document.getElementById('root')).render(<Gallery/>);
