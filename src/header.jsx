import {useEffect,useState} from 'react'
import react from './assets/react.svg'

// components
import {use_context} from './components/provider'
import Search_result from './components/search_result'
import Profil_utilisateur from './components/profil_utilisateur'

// util
import {indexOf} from './utils'

// icon
import { PiStudent,PiChalkboardTeacherFill } from "react-icons/pi"
import { SiGoogleclassroom } from "react-icons/si"
import { FiBook, FiHome } from "react-icons/fi"
import {FaRegFileAlt,FaChalkboardTeacher,FaUserTie,FaUserShield} from 'react-icons/fa'
import {MdAssignment,MdOutlineCategory,MdMenuBook,MdLogout} from 'react-icons/md'
import {BsJournalText} from 'react-icons/bs'
import {GiBrain,GiLevelEndFlag} from 'react-icons/gi'

// api
import Ecole_api from './api/ecole-api'


export let menus=[
	{
		page:0,
		icon:<FiHome className='text-2xl pr-2'/>,
		label:"Accueil",
	},
	{
		page:1,
		icon:<BsJournalText className='text-2xl pr-2'/>,
		label:"Bulletin",
	},
	{
		page:2,
		icon:<PiStudent className='pr-2 text-2xl'/>,
		label:"Eleve",
	},
	{
		page:3,
		icon:<SiGoogleclassroom className='pr-2 text-2xl'/>,
		label:"Classe",
	},
	{
		page:4,
		icon:<MdOutlineCategory className='pr-2 text-2xl'/>,
		label:'Section'
	},
	{
		page:5,
		icon:<GiLevelEndFlag className='pr-2 text-2xl'/>,
		label:'Niveau'
	},
	{
		page:6,
		icon:<FiBook className='pr-2 text-2xl'/>,
		label:'Matiere'
	},
	{
		page:7,
		icon:<GiBrain className='pr-2 text-2xl'/>,
		label:'Serie'
	},
	{
		page:8,
		icon:<FaUserShield className='pr-2 text-2xl'/>,
		label:'Role'
	},
	{
		page:9,
		icon:<FaUserTie className='pr-2 text-xl'/>,
		label:'Personnel'
	},
	{
		page:10,
		icon:<MdMenuBook className='pr-2 text-2xl'/>,
		label:'Groupe'
	},
	{
		page:11,
		icon:<FaChalkboardTeacher className='pr-2 text-2xl'/>,
		label:'Enseignement'
	},
	{
		page:12,
		icon:<MdAssignment className='pr-2 text-2xl'/>,
		label:'Evaluation'
	},
	{
		page:13,
		icon:<FaRegFileAlt className='pr-2 text-xl'/>,
		label:'Note'
	},
	{
		page:14,
		icon:<PiChalkboardTeacherFill className='pr-2 text-2xl'/>,
		label:'Prof.Principal'
	}
];
const menu=[];
const nivAccess=JSON.parse(sessionStorage.getItem('personnel') || '{}').nivAccess || [];
console.log(indexOf(nivAccess,['1','0','2']));
if(indexOf(nivAccess,['1','0','2']))
	menu.push(...menus);
else{
	if(indexOf(nivAccess,'3'))
		menu.push(menus[2])
	if(nivAccess.indexOf('5')!=-1)
		menu.push(menus[13])
}
menu.sort((a,b)=>a.label.toString().localeCompare(b.label.toString()));

export default function Header({children}){
	const {
		page,setPage,show_menu_lateral,setShow_menu_lateral
	}=use_context();
	const [search_value,setSearch_value]=useState('');
	const [data_result,setData_result]=useState([]);
	const [ecole,setEcole]=useState({})

	// resultat de l'ecole
	useEffect(()=>{
		(async ()=>{
			setEcole(await Ecole_api.read_ecole());
		})();
	},[])

	// resultat de la recherche de menu
	useEffect(()=>{
		setData_result(menu.filter(e=>e.label.toLowerCase().indexOf(search_value.toLowerCase())!=-1).map(e=>({...e,value:e.label})))
	},[search_value])

	return <div className='overflow-x-hidden w-full'>
		{/*menu lateral*/}
		<div 
			onClick={()=>setShow_menu_lateral(false)}
			className={`
				z-[19] w-[100vw] h-[100vh] left-0 top-0 fixed bg-[rgba(0,0,0,0.4)] xl:hidden
				${show_menu_lateral?'block':'hidden'}
			`}
		>
		</div>
		<div className={`
			${show_menu_lateral?'left-[0px]':'left-[-250px]'}
			z-[20] w-[250px] px-[10px] py-2 bg-[#F7F2F2] h-[100vh]
			overflow-x-hidden fixed top-0 transition-all duration-500
		`}>
			{/*logo et nom de l'ecole*/}
			<div className='w-full text-center py-2'>
				<div className='flex justify-center py-2'>
					<img src={ecole.logo || react} className='w-[70px] h-[70px]'/>
				</div>
				<div className='font-bold text-xl break-all'>
					{ecole.nomEcole || 'Lycee Bilingue'}
				</div>
			</div>

			<div className='py-2 border-b-2 border-gray-300'>
				<Profil_utilisateur/>
			</div>

			{/*info de l'utilisateur connecter*/}
			{/*barre de recherche*/}
			<div className='my-[10px]'>
				<Search_result
					data={data_result}
					onClick={(res)=>{
						setPage(res.page);
						setSearch_value('');
					}}
					handleSearch={(e)=>setSearch_value(e.currentTarget.value)}
					search={search_value}
					icon={data_result.map(e=>e.icon)}
					className='bg-white'
				/>
			</div>
			
			{/*list des menu*/}
			<div className={`h-[calc(100vh-360px)] overflow-y-auto border-b border-gray-300`}>
				{menu.map((item,i)=>(
					<div 
						key={i} 
						onClick={()=>{setPage(item.page)}}
						className={`
							${item.page==page?'bg-black text-white':'hover:bg-[#ccc]'} 
							pl-[20px] pr-[10px] py-2 my-1 pl-[15px]
							inline-block cursor-pointer items-center min-w-[150px] 
							rounded-full transition-all duration-500
						`}
					>
						<div className='flex items-center'>{item.icon || ''} {item.label}</div>
					</div>
				))}
			</div>
			<div>
				<div 
					className='cursor-pointer my-2 py-2 rounded-full px-5 inline-block transition-all duration-500 hover:hover:bg-[#ccc]' 
					onClick={()=>{sessionStorage.removeItem('personnel');location.reload()}}
				>
					<div className='flex items-center '>
						<div><MdLogout className='text-xl pr-1'/></div>
						<div>Deconnexion</div>
					</div>
				</div>
				<div className='pb-2 pt-5 relative top-[0px] text-gray-500 text-center'>
					Mysfirst
				</div>
			</div>
		</div>

		{/*body*/}
		<div className={`
			${show_menu_lateral?'w-[calc(100%-250px)] left-[250px]':'w-full left-0'}
			absolute top-0 transition-all duration-500
			h-full overflow-x-hidden overflow-y-auto
		`}>	
			{children}
		</div>

	</div>
}