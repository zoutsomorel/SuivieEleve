// react
import {useState,useEffect} from 'react'
// component
import Form from '../form'
import Loader from '../loader'
import {use_context} from '../provider'
// icon
import {FaRegUser} from 'react-icons/fa';
import { MdWarning } from "react-icons/md"

// api
import Role_api from '../../api/role-api'
import onLine from '../../api/online'

export default function Form_role({
	nomRole,_id,setOpen,desactive
}){
	// provider
	const {dataRole,setDataRole}=use_context();
	// state
	const [data,setDatas]=useState({nomRole,idRole:_id,desactive});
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
			let res=await Role_api.update_role(data,'nomRole');
			if(typeof res=='string') return setError(res);
			setDataRole('list_role',
				dataRole['list_role'].map(e=>e._id==res._id?res:e)
				.sort((a,b)=>a.nomRole.localeCompare(b.nomRole))
			)
		}else{
			let nomRole=data['nomRole'].split('\n');
			let res=await Role_api.create_role({
				...data,
				...(nomRole.length>1?{nomRole}:{})
			},'nomRole');
			if(typeof res=='string') return setError(res);
			setDataRole('list_role',
				[...dataRole['list_role'],...(Array.isArray(res)?res:[res])].sort((a,b)=>a.nomRole.localeCompare(b.nomRole))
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
			title={_id?nomRole:''}
			title_submit={_id?'Modifier':'Ajouter'}
			champs={[
				{
					info:node!='textarea'?'':<div className='text-red-500 pb-2 flex items-center'><div className='px-2'><MdWarning /></div><div>Chaque ligne enregistre un role</div></div>,
					node:node,
					value:data['nomRole'] || '',
					label:'Nom du role',
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('nomRole',v)
				},
			]}
		/>
		{data['loader'] && <Loader/>}
	</>
}