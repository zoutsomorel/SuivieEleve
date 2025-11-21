// components
import Option from './option'
import {use_context} from './provider'

// icon
import {MdEdit} from 'react-icons/md'
import {FaTrash} from 'react-icons/fa'
import { IoEyeSharp } from "react-icons/io5"

export default function Mod_supp({onMod,onSupp,onPlus,active,isDepend=true}){
	const {show_menu_lateral}=use_context();
	let options=[];
	if(onPlus){
		options.push({	
			label:'Voir.Plus',
			icon:<IoEyeSharp className='text-xl'/>,
			onClick:onPlus
		})
	}
	if(active){
		options.push({
			label:!active.isActive?'Activer':'Desactiver',
			onClick:active.onAct,
			icon:<IoEyeSharp className='text-xl'/>
		})
	}
	if(onMod){
		options.push({	
			label:'Modifier',
			icon:<MdEdit className='text-xl'/>,
			onClick:onMod
		})
	}
	if(onSupp){
		options.push({	
			label:'Supprimer',
			icon:<FaTrash className='text-xl'/>,
			onClick:onSupp
		})
	}
	return <div className='flex justify-center'>
		<Option
			classNameOption={`${isDepend?(show_menu_lateral?'mx-[-250px]':'mx-[-10px]'):''}`}
			options={options}
			isDepend={isDepend}
		/>
	</div>
}