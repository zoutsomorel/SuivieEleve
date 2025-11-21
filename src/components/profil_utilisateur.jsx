// react
import {useState} from 'react';
// component
import Popup from './popup.jsx'
import Form_personnel from './personnel/form-personnel'

// icon
import { FaRegUserCircle,FaRegEdit } from "react-icons/fa"

export default function Profil_utilisateur({}){
	const [open,setOpen]=useState(false);
	const per=JSON.parse(sessionStorage.getItem('personnel'))
	// console.log(per);
	return <><div className='flex items-center w-full '>
		<div className='max-w-[50px]'>
			<FaRegUserCircle className='text-xl'/>
		</div>
		<div className='flex-1 truncate font-bold text-center px-2'>
			{per.nomPersonnel}
		</div>
		<div className='max-w-[50px]' onClick={()=>setOpen(true)}>
			<FaRegEdit className='text-xl'/>
		</div>
	</div>
	<Popup titre={'Modifier son profil'} open={open} onClose={()=>setOpen(false)}>
		<div className='md:w-[500px] w-[90vw]'>
			<Form_personnel
				{...per}
				isPersonnel={true}
			/>
		</div>
	</Popup>
	</>
}