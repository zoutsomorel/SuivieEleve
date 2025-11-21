// react
import {useState,useEffect} from 'react'
// component
import Form from '../form'
import Loader from '../loader'
import {use_context} from '../provider'

// icon
import {FaRegUser} from 'react-icons/fa';
import { MdWarning } from 'react-icons/md'
import { GiLevelEndFlag, GiBrain } from 'react-icons/gi'

// api
import Serie_api from '../../api/serie-api'
import Niveau_api from '../../api/niveau-api'
import onLine from '../../api/online'

// utils
import {use_list_option} from '../../utils'

export default function Form_serie({
	nomSerie,_id,setOpen,idNiveau,desactive
}){
	// provider
	const {dataSerie,setDataSerie,dataNiveau,setDataNiveau}=use_context();

	// state
	const [data,setDatas]=useState({nomSerie,idSerie:_id,idNiveau,desactive});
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
		const d={
			...data,
			idNiveau:data.idNiveau.filter(e=>e.length>5)
		}
		if(_id){
			let res=await Serie_api.update_serie(d,'nomSerie');
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			setDataSerie('list_serie',
				dataSerie['list_serie'].map(e=>e._id==res._id?res:e)
				.sort((a,b)=>a.nomSerie.localeCompare(b.nomSerie))
			)
		}

		else{
			let nomSerie=data['nomSerie'].split('\n');
			let res=await Serie_api.create_serie({
				...d,
				...(nomSerie.length>1?{nomSerie}:{})
			},'nomSerie');
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			setDataSerie('list_serie',
				[...dataSerie['list_serie'],...(Array.isArray(res)?res:[res])].sort((a,b)=>a.nomSerie.localeCompare(b.nomSerie))
			)
		}

		setData('loader',false);
		if(setOpen) setOpen(false);
	}
	const [node,setNode]=useState('input');
	useEffect(()=>{
		(async()=>{
			if(!_id && (await onLine())) setNode('textarea');
			if(!dataNiveau['list_niveau'].length) 
				setDataNiveau('list_niveau',await Niveau_api.read_all_niveau());
		})()
	},[]);

	// liste des options du niveau
	const [list_niveau,setList_niveau]=use_list_option(
		dataNiveau['list_niveau'],'nomNiveau',data['idNiveau'],
		(v)=>setData('idNiveau',v),true
	)
	
	return <>
		<Form
			className={`
				${data['click']?'pb-[100px]':''}
			`}
			label_submit={!_id?'Ajouter':'Modifier'}
			error={data['error']}
			handleSubmit={handleSubmit}
			col_element={1}
			title={_id?nomSerie:''}
			title_submit={_id?'Modifier':'Ajouter'}
			champs={[
				{
					node:'select_multiple',
					value:data['idNiveau'] || '',
					label:'Niveau',
					options:list_niveau,
					icon:<GiLevelEndFlag className='text-xl'/>,
					setValue:(v)=>setData('idNiveau',v)
				},
				{
					info:node!='textarea'?'':<div className='text-red-500 pb-2 flex items-center'><div className='px-2'><MdWarning /></div><div>Chaque ligne enregistre une serie</div></div>,
					node:node,
					value:data['nomSerie'] || '',
					label:'Nom de la serie',
					icon:<GiBrain className='text-xl'/>,
					setValue:(v)=>setData('nomSerie',v)
				},
			]}
		/>
		{data['loader'] && <Loader/>}
	</>
}