// react
import {useState,useEffect} from 'react'

// component
import Form from '../form'
import Loader from '../loader'
import {use_context} from '../provider'

// icon
import {FaRegUser} from 'react-icons/fa';

// api
import Personnel_api from '../../api/personnel-api'
import Role_api from '../../api/role-api'
import onLine from '../../api/online'

export default function Form_personnel({
	nomPersonnel,_id,setOpen,idRole,nivAccess,login,isPersonnel=false,pwd,desactive,idEcole
}){

	// provider
	const {dataPersonnel,setDataPersonnel,setDataRole,dataRole}=use_context();

	// state
	const [data,setDatas]=useState({pwd:pwd || '',nivAccess,nomPersonnel,idPersonnel:_id,idRole,login:login || '',pwd:pwd||''});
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
			let res=await Personnel_api.update_personnel(data,'nomPersonnel');
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			if(isPersonnel){
				sessionStorage.setItem('personnel',JSON.stringify({...res,pwd:data['pwd']}));
				location.reload();
			}
			setDataPersonnel('list_personnel',
				dataPersonnel['list_personnel'].map(e=>e._id==res._id?res:e)
				.sort((a,b)=>a.nomPersonnel.localeCompare(b.nomPersonnel))
			)
		}else{
			let nomPersonnel=data['nomPersonnel'].split('\n');
			let res=await Personnel_api.create_personnel({
				...data,
				...(nomPersonnel.length>1?{nomPersonnel}:{})
			},'nomPersonnel');
			if(typeof(Array.isArray(res)?res[0]:res)=='string') return setError(res);
			setDataPersonnel('list_personnel',
				[...dataPersonnel['list_personnel'],...(Array.isArray(res)?res:[res])].sort((a,b)=>a.nomPersonnel.localeCompare(b.nomPersonnel))
			)
		}
		setData('loader',false);
		if(setOpen) setOpen(false);
	}
	const [node,setNode]=useState('input');
	useEffect(()=>{
		(async()=>{
			if(!_id && (await onLine())) setNode('textarea');
			if(!dataRole['list_role'].length) setDataRole('list_role',await Role_api.read_all_role())
		})()
	},[]);
	const list_role_actif=dataRole['list_role'].filter(e=>(!e.desactif || e._id==idRole))
	data['idRole']=data['idRole'] || [(list_role_actif[0] || {_id:''})._id];

	// niveau d'access
	const list_niveau_access=[
		'C\'est l\'admin principal et peut tout faire',
		'c\'est l\'admin secondaire choisit par le l\'admin principal',
	]
	data['nivAccess']=data['nivAccess'] || ['1'];
	return <>
		<Form
			className={`
				${data['click_1']?'pb-[50px]':''}
				${data['click_2']?'pb-[100px]':''}
			`}
			label_submit={!_id?'Ajouter':'Modifier'}
			error={data['error']}
			handleSubmit={handleSubmit}
			col_element={!isPersonnel?2:1}
			title={_id?nomPersonnel:''}
			title_submit={_id?'Modifier':'Ajouter'}
			champs={[
				...(!isPersonnel?[{		
						node:'select_multiple',
						value:data['idRole'],
						label:'Role',
						icon:<FaRegUser className='text-xl'/>,
						setValue:(v)=>setData('idRole',v),
						options:list_role_actif.map(e=>({value:e.nomRole,id:e._id})),
						onClick:(v)=>setData('click_1',v)
					},
					{		
						node:'select_multiple',
						value:data['nivAccess'],
						label:'Niveaux d\'access',
						icon:<FaRegUser className='text-xl'/>,
						setValue:(v)=>setData('nivAccess',v),
						options:['1','2','3','4','5'].map(e=>({value:e,id:e})),
						onClick:(v)=>setData('click_2',v)
					},
					{
						value:data['nomPersonnel'] || '',
						required:true,
						label:'Nom du personnel',
						icon:<FaRegUser className='text-xl'/>,
						setValue:(v)=>setData('nomPersonnel',v)
					},
				]:[]),
				{
					value:data['login'],
					required:true,
					label:'Login du personnel',
					icon:<FaRegUser className='text-xl'/>,
					setValue:(v)=>setData('login',v)
				},
				...(_id?[
					{
						value:data['pwd'],
						required:true,
						label:'Mot de passe',
						type:'passWord',
						icon:<FaRegUser className='text-xl'/>,
						setValue:(v)=>setData('pwd',v)
					}
				]:[])
			]}
		/>
		{data['loader'] && <Loader/>}
	</>
}