// react
import {useState,useEffect} from 'react'

export function handleSearch(e,setValue){
	setValue(e.current.value);
}

export function use_list_option(lists,champ_value,value,setValue,desactive=false,isMutiple=false){
	const [list,setList]=useState([]);
	const [count,setCount]=useState(0);

	useEffect(()=>{
		if(!(lists || []).length) return;
		let lis=[...lists]
		if(desactive==true) lis=lis.filter(e=>!e.desactive);
		if(Array.isArray(champ_value)){
			let m=[];
			lis.forEach(e=>{
				if(!m.some(a=>a[champ_value[0]]==e[champ_value[0]])) m.push(e);
			});
			lis=[...m];
		}
		if(desactive=='filter'){
			lis=[
				(Array.isArray(champ_value)?{[champ_value[0]]:'',[champ_value[1]]:'Tout'}
				:{_id:'',[champ_value]:'Tout'}),
				...lis
			]	
	
		}
		setList(lis.map(e=>(
			Array.isArray(champ_value)?{...e,id:e[champ_value[0]],value:e[champ_value[1]]}:{...e,id:e._id,value:e[champ_value]}
		)));
		setCount(Math.random());

	},[lists]);

	useEffect(()=>{
		if(setValue){
			if(value==undefined || (Array.isArray(value)?!value.at(-1):false)){
				let val=(list[0] || {})[Array.isArray(champ_value)?champ_value[0]:'_id'];
				setValue(isMutiple?[val||'']:val);
			}
		}
	},[count,value])

	return [list,setList]
}

export function indexOf(tab,index){
	if(Array.isArray(index)){
		let t=false;
		for(let e of index){
			t=indexOf(tab,e);
			if(t) break;
		}
		return t;
	}else return tab.some(e=>e==index);
}