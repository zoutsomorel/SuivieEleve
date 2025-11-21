// react
import {useState,useEffect} from 'react'

// component
import Form from '../form'
import Loader from '../loader'
import {use_context} from '../provider'

// icon
import {FaRegUser} from 'react-icons/fa';
import { MdWarning, MdOutlineCategory } from 'react-icons/md'
import { SiGoogleclassroom } from 'react-icons/si'

// api
import Matiere_api from '../../api/matiere-api'
import Section_api from '../../api/section-api'
import onLine from '../../api/online'

export default function Form_matiere({
	nomMatiere,_id,setOpen,desactive,idSection
}){
	// provider
	const {dataMatiere,setDataMatiere,dataSection,setDataSection}=use_context();

	// state
	const [data,setDatas]=useState({nomMatiere,idMatiere:_id,desactive,idSection});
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
			let res=await Matiere_api.update_matiere(data,'nomMatiere');
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			setDataMatiere('list_matiere',
				dataMatiere['list_matiere'].map(e=>e._id==res._id?res:e)
				.sort((a,b)=>a.nomMatiere.localeCompare(b.nomMatiere))
			)
		}

		else{
			let nomMatiere=data['nomMatiere'].split('\n');
			let res=await Matiere_api.create_matiere({
				...data,
				...(nomMatiere.length>1?{nomMatiere}:{})
			},'nomMatiere');
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			setDataMatiere('list_matiere',
				[...dataMatiere['list_matiere'],...(Array.isArray(res)?res:[res])].sort((a,b)=>a.nomMatiere.localeCompare(b.nomMatiere))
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

	// le premier idSection
	useEffect(()=>{
		if(!dataSection['list_section'].length) return;
		if(!Array.isArray(data['idSection'])) setData('idSection',[dataSection['list_section'][0]._id])
	},[dataSection['list_section']]);

	// liste des sections
	const [list_section,setList_section]=useState([]);
	useEffect(()=>{
		if(!dataSection['list_section'].length) return;
		const list=dataSection['list_section'].filter(e=>!e.desactive);
		if(!Array.isArray(data['idSection'])) setData('idSection',[dataSection['list_section'][0]._id])
		setList_section(list);
	},[dataSection['list_section']])
	
	return <>
		<Form
			className={`
				${data['click']?'pb-[150px]':''}
			`}
			label_submit={!_id?'Ajouter':'Modifier'}
			error={data['error']}
			handleSubmit={handleSubmit}
			col_element={1}
			title={_id?nomMatiere:''}
			title_submit={_id?'Modifier':'Ajouter'}
			champs={[
				{
					node:'select_multiple',
					value:data['idSection'] || [],
					label:'Section',
					options:list_section.map(e=>({id:e._id,value:e.nomSection})),
					icon:<MdOutlineCategory className='text-xl'/>,
					setValue:(v)=>setData('idSection',v),
					onClick:(v)=>setData('click',v)
				},
				{
					info:node!='textarea'?'':<div className='text-red-500 pb-2 flex items-center'><div className='px-2'><MdWarning /></div><div>Chaque ligne enregistre une matiere</div></div>,
					node:node,
					value:data['nomMatiere'] || '',
					label:'Nom de la matiere',
					icon:<SiGoogleclassroom className='text-xl'/>,
					setValue:(v)=>setData('nomMatiere',v)
				},
			]}
		/>
		{data['loader'] && <Loader/>}
	</>
}