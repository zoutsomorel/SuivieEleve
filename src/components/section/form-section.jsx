// react
import {useState,useEffect} from 'react'
// component
import Form from '../form'
import Loader from '../loader'
import {use_context} from '../provider'
// icon
import {FaRegUser} from 'react-icons/fa';
import {MdWarning,MdOutlineCategory} from 'react-icons/md';
// api
import Section_api from '../../api/section-api'
import onLine from '../../api/online'

export default function Form_section({
	nomSection,_id,setOpen,desactive
}){
	// provider
	const {dataSection,setDataSection}=use_context();

	// state
	const [data,setDatas]=useState({nomSection,idSection:_id,desactive});
	const setData=(att,value)=>setDatas(prev=>({...prev,[att]:value}));

	// gestion des erreurs
	const setError=(message)=>{
		setData('loader',false);
		setData('error',Array.isArray(message)?<>{massage.map((e,i)=><div key={i}>{e}</div>)}</>:message);
		setTimeout(()=>setData('error',''),5000)
	}

	// submit
	const handleSubmit=async (e)=>{
		e.preventDefault();
		setData('loader',true);
		if(_id){
			let res=await Section_api.update_section(data,'nomSection');
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			setDataSection('list_section',
				dataSection['list_section'].map(e=>e._id==res._id?res:e)
				.sort((a,b)=>a.nomSection.localeCompare(b.nomSection))
			)
		}else{
			let nomSection=data['nomSection'].split('\n');
			let res=await Section_api.create_section({
				...data,
				...(nomSection.length>1?{nomSection}:{})
			},'nomSection');
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			setDataSection('list_section',
				[...dataSection['list_section'],...(Array.isArray(res)?res:[res])].sort((a,b)=>a.nomSection.localeCompare(b.nomSection))
			)
		}
		setData('loader',false);
		if(setOpen) setOpen(false);
	}
	const [node,setNode]=useState('input');
	useEffect(()=>{
		(async()=>{
			if(!_id && (await onLine())) setNode('textarea')
		})()
	},[]);
	
	return <>
		<Form
			className={`
				${data['click']?'pb-[100px]':''}
			`}
			label_submit={!_id?'Ajouter':'Modifier'}
			error={data['error']}
			handleSubmit={handleSubmit}
			col_element={1}
			title={_id?nomSection:''}
			title_submit={_id?'Modifier':'Ajouter'}
			champs={[
				{
					info:node!='textarea'?'':<div className='text-red-500 pb-2 flex items-center'><div className='px-2'><MdWarning /></div><div>Chaque ligne enregistre une section</div></div>,
					node:node,
					value:data['nomSection'] || '',
					label:'Nom de la section',
					icon:<MdOutlineCategory className='text-xl'/>,
					setValue:(v)=>setData('nomSection',v)
				},
			]}
		/>
		{data['loader'] && <Loader/>}
	</>
}