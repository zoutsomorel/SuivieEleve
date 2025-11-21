// react
import {useState,useEffect} from 'react'
// component
import Form from '../form'
import Loader from '../loader'
import {use_context} from '../provider'
// icon
import {FaRegUser} from 'react-icons/fa';
// api
import Groupe_api from '../../api/groupe-api'
import Section_api from '../../api/section-api'
import onLine from '../../api/online'

export default function Form_groupe({
	nomGroupe,_id,setOpen,desactive
}){
	// provider
	const {dataGroupe,setDataGroupe,dataSection,setDataSection}=use_context();
	// state
	const [data,setDatas]=useState({nomGroupe,idGroupe:_id,desactive:desactive || false});
	const setData=(att,value)=>setDatas(prev=>({...prev,[att]:value}));
	// gestion des erreurs
	const setError=(message)=>{
		setData('loader',false);
		setData('error',message);
		setTimeout(()=>setData('error',''),5000)
	}
	// submit
	const handleSubmit=async (e)=>{
		e.preventDefault();
		setData('loader',true);
		if(_id){
			let res=await Groupe_api.update_groupe(data,'nomGroupe');
			if(typeof res=='string') return setError(res);
			setDataGroupe('list_groupe',
				dataGroupe['list_groupe'].map(e=>e._id==res._id?res:e)
				.sort((a,b)=>a.nomGroupe.localeCompare(b.nomGroupe))
			)
		}else{
			let nomGroupe=data['nomGroupe'].split('\n');
			let res=await Groupe_api.create_groupe({
				...data,
				...(nomGroupe.length>1?{nomGroupe}:{})
			},'nomGroupe');
			if(typeof res=='string') return setError(res);
			setDataGroupe('list_groupe',
				[...dataGroupe['list_groupe'],...(Array.isArray(res)?res:[res])].sort((a,b)=>a.nomGroupe.localeCompare(b.nomGroupe))
			)
		}
		setData('loader',false);
		if(setOpen) setOpen(false);
	}
	const [node,setNode]=useState('input');
	useEffect(()=>{
		(async()=>{
			if(!_id && (await onLine())) setNode('textarea');
			if(!dataSection['list_section'].length) 
				setDataSection('list_section',await Section_api.read_all_section());
		})()
	},[]);
	let list_section=dataSection['list_section'].filter(e=>e.desactive)
	data['idSection']=data['idSection'] || (list_section[0] || {_id:''})._id
	return <>
		<Form
			className={`
				${data['click']?'pb-[100px]':''}
			`}
			label_submit={!_id?'Ajouter':'Modifier'}
			error={data['error']}
			handleSubmit={handleSubmit}
			col_element={1}
			title={_id?nomGroupe:''}
			title_submit={_id?'Modifier':'Ajouter'}
			champs={[
				{
					node:'select',
					value:data['idSection'] || '',
					label:'Section',
					options:list_section.map(e=>({id:e._id,value:e.nomSection})),
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('idSection',v)
				},
				{
					info:node!='textarea'?'':<div className='text-red-500 pb-2 text-right'>Chaque ligne enregistre une groupe</div>,
					node:node,
					value:data['nomGroupe'] || '',
					label:'Nom de la groupe',
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('nomGroupe',v)
				},
			]}
		/>
		{data['loader'] && <Loader/>}
	</>
}