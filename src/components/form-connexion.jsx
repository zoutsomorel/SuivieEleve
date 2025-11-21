// react
import {useState,useEffect} from 'react';

// 
import Form from './form';
import Loader from './Loader'

// api
import Personnel_api from '../api/personnel-api';
import Ecole_api from '../api/ecole-api';

// element
import Input from './input';
import SelectSearch from './select';

// image
import ecole from '../assets/ecole.webp'
// import { useServerMatiere } from '../context/matiere';


export default function FormulaireConnexion(){
	// const {setDataPreload} = useServerMatiere()
	// state
	const [login,setLogin]=useState('');
	const [pwd,setPwd]=useState('');
	const [message,setMessage]=useState('');
	const [option,setOption]=useState([]);
	const [select,setSelect]=useState({});
	const [loader,setLoader]=useState(false);


	// fonction
	const handleSubmit=(e)=>{
		e.preventDefault();
		setLoader(true);
		// setDataPreload(prev => ({...prev, etat:true}));
		const data={
			login:login,
			pwd:pwd,
			idEcole:select
		}
		Personnel_api.connexion_personnel(data).then(res=>{
			setLoader(false);
			if(typeof(res)=='string'){
				setMessage(res);
				setTimeout(()=>setMessage(''),3000);
			}else{
				setMessage('Connexion reussit');
				setTimeout(()=>{
					location.reload();
					// setDataPreload(prev => ({...prev, etat:false}));
				},3000);
			}
		})

	}

	let t=false;
	useEffect(()=>{

		if(t) return;
		Ecole_api.liste_ecole().then(data=>{
			console.log(data);
			data=data.map((e)=>({id:e._id,value:e.nomEcole}));
			setOption(data);
			setSelect(data[0].id)
		})
		t=true;

	},[])

	return <><div style={{backgroundImage:`url('${ecole}')`}} className={`w-full h-full left-0 top-0 flex justify-center items-center fixed bg-cover bg-center`}>
		<center>
			<div className='md:w-[600px] w-[95%]'>
			<div className='text-center bg-gradient-to-b p-5 from-[rgba(255,255,255,0.9)] to-[rgba(254,136,51,0.9)] rounded-[20px] h-[250px] w-full'>
				<b className='bg-blue-40 text-3xl [line-height:1.8]'>
					MyFirstNote
				</b> <br/> 

				<b className='bg-blue-40 text-whit [line-height:1.8]'>
					Gérer efficacement les notes dans votre établissement.
				</b> <br/>
			
				<b className='bg-blue-400 text-white [line-height:1.8]'>
					Avoir une total contrôle et détaillé de tout ce qui se passe dans l'établissement
				</b>

			</div>
			<Form
				handleSubmit={handleSubmit}
				title='Se connecter'
				className='my-[-20px] top-[-40px] relative p-5 rounded-[20px] w-[90%] md:w-[300px]  text-start bg-[rgba(255,255,255,0.98)] shadow'
				error={message.indexOf("n'existe")!=-1?message:''}
				success={message.indexOf("n'existe")==-1?message:''}
				label_submit={'Se connecter'}
				champs={[
					{
						node:'select',
						value:select,
						setValue:setSelect,
						options:option,
						label:'Ecole'
					},
					{
						value:login,
						setValue:setLogin,
						label:'Login'
					},
					{
						type:'password',
						value:pwd,
						setValue:setPwd,
						required:false,
						label:'Mot de passe'
					}
				]}
			/>
		</div>
		</center>
	</div>
	{loader && <Loader/>}
	</>

}