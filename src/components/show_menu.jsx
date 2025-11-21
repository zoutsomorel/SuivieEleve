import {use_context} from './provider'
// icon
import { RiMenu3Fill } from "react-icons/ri"
import { FaArrowLeft } from "react-icons/fa6"

export default function Show_menu({className}){

	const {show_menu_lateral,setShow_menu_lateral}=use_context();
	return <div 
		onClick={()=>setShow_menu_lateral(!show_menu_lateral)}
		className={`flex items-center cursor-pointer px-2 ${className}`}
	>
		{!show_menu_lateral?<RiMenu3Fill className='text-2xl'/>:<div className='border-r pr-2 border-gray-500'><FaArrowLeft className='text-2xl'/></div>}
	</div>

}