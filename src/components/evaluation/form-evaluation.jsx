// react
import {useState,useEffect} from 'react'
// component
import Form from '../form'
import Loader from '../loader'
import {use_context} from '../provider'
// icon
import {FaRegUser} from 'react-icons/fa';
// api
import Evaluation_api from '../../api/evaluation-api'
import onLine from '../../api/online'

export default function Form_evaluation({
	nomEvaluation,_id,setOpen
}){
	// provider
	const {dataEvaluation,setDataEvaluation}=use_context();
	// state
	const [data,setDatas]=useState({nomEvaluation,idEvaluation:_id});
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
			let res=await Evaluation_api.update_evaluation(data,'nomEvaluation');
			if(typeof res=='string') return setError(res);
			setDataEvaluation('list_evaluation',
				dataEvaluation['list_evaluation'].map(e=>e._id==res._id?res:e)
				.sort((a,b)=>a.nomEvaluation.localeCompare(b.nomEvaluation))
			)
		}else{
			let nomEvaluation=data['nomEvaluation'].split('\n');
			let res=await Evaluation_api.create_evaluation({
				...data,
				...(nomEvaluation.length>1?{nomEvaluation}:{})
			},'nomEvaluation');
			if(typeof res=='string') return setError(res);
			setDataEvaluation('list_evaluation',
				[...dataEvaluation['list_evaluation'],...(Array.isArray(res)?res:[res])].sort((a,b)=>a.nomEvaluation.localeCompare(b.nomEvaluation))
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
			title={_id?nomEvaluation:''}
			title_submit={_id?'Modifier':'Ajouter'}
			champs={[
				{
					info:node!='textarea'?'':<div className='text-red-500 pb-2 text-right'>Chaque ligne enregistre une evaluation</div>,
					node:node,
					value:data['nomEvaluation'] || '',
					label:'Nom de la evaluation',
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('nomEvaluation',v)
				},
			]}
		/>
		{data['loader'] && <Loader/>}
	</>
}