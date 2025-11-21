// react
import {useState,useEffect} from 'react'

// component
import Form from '../form'
import Loader from '../loader'
import {use_context} from '../provider'

// icon
import {FaRegUser} from 'react-icons/fa';

// api
import Principal_api from '../../api/principal-api'
import Classe_api from '../../api/classe-api'
import Personnel_api from '../../api/personnel-api'
import onLine from '../../api/online'

// utils
import {use_list_option} from '../../utils';

export default function Form_principal({
	idPersonnel,_id,setOpen,idClasse,nomPersonnel,nomClasse
}){
	// provider
	const {
		dataPrincipal,setDataPrincipal,
		dataClasse,setDataClasse,
		dataPersonnel,setDataPersonnel
	}=use_context();

	// state
	const [data,setDatas]=useState({idPrincipal:_id,idClasse,idPersonnel,loader:true});
	const setData=(att,value)=>setDatas(prev=>({...prev,[att]:value}));

	// gestion des erreurs
	const setError=(message)=>{
		setData('loader',false);
		setData('error',Array.isArray(message)?<>{massage.map((e,i)=><div key={i}>{e}</div>)}</>:message);
		setTimeout(()=>setData('error',''),5000)
	}

	// optenir les elements
	const [node,setNode]=useState('select_multiple');
	useEffect(()=>{
		(async()=>{
			if(!(await onLine()) || _id) setNode('select')
			if(!dataClasse['list_classe'].length) 
				setDataClasse('list_classe',await Classe_api.read_all_classe(false))
			if(!dataPersonnel['list_personnel'].length)
				setDataPersonnel('list_personnel',await Personnel_api.read_all_personnel(false))
			setData('loader',false);
		})()
	},[]);

	
	// submit
	const handleSubmit=async (e)=>{
		e.preventDefault();
		setData('loader',true);

		if(_id){
			let res=await Principal_api.update_principal(data,'idClasse');
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			setDataPrincipal('list_principal',
				dataPrincipal['list_principal'].map(e=>e._id==res._id?res:e)
				.sort((a,b)=>(a.nomPersonnel || '').localeCompare(b.nomPersonnel || ''))
			)
		}

		else{
			let res=await Principal_api.create_principal(data,'idClasse');
			console.log(res);
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			setDataPrincipal('list_principal',
				[
					...dataPrincipal['list_principal'],
					...(Array.isArray(res)?res:[res])
				].sort((a,b)=>(a.nomPersonnel || '').localeCompare(b.nomPersonnel || ''))
			)
		}
		setData('loader',false);
		if(setOpen) setOpen(false);
	}

	// liste des personnels
	const [list_personnel]=use_list_option(
		dataPersonnel['list_personnel'],'nomPersonnel',data['idPersonnel'],
		(v)=>setData('idPersonnel',v),true
	)

	// list classe dans les options
	const [list_classe]=use_list_option(
		dataClasse['list_classe'],'nomClasse',data['idClasse'],
		(v)=>setData('idClasse',v),true,true
	)

	return <>
		<Form
			className={`
				${data['click']?'pb-[150px]':''}
				${data['click1']?'pb-[200px]':''}
			`}
			label_submit={!_id?'Ajouter':'Modifier'}
			error={data['error']}
			handleSubmit={handleSubmit}
			col_element={1}
			title={_id?'P.P '+nomPersonnel+' en '+nomClasse:''}
			title_submit={_id?'Modifier':'Ajouter'}
			champs={[
				{
					node:node,
					value:data['idClasse'] || [],
					label:'Classe',
					options:list_classe,
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('idClasse',v),
					onClick:(v)=>setData('click',v)
				},
				{
					node:'select',
					value:data['idPersonnel'] || '',
					label:'Enseignant',
					options:list_personnel,
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('idPersonnel',v),
					onClick:(v)=>setData('click1',v)
				}
			]}
		/>
		{data['loader'] && <Loader/>}
	</>
}