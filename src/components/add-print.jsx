// icon
import {FaPlus} from "react-icons/fa"
import { MdOutlineLocalPrintshop } from "react-icons/md"

export default function Add_print({onAdd,onPrint}){
	return <>
		{onAdd && <div
			onClick={onAdd} 
			className='mx-1 cursor-pointer flex px-5 bg-blue-500 text-white flex py-2 rounded-[20px]'>
			<div className='flex items-center'>
				<FaPlus className='lg:text-xl lg:pr-2'/>
			</div>
			<div className='items-center hidden lg:flex'>
				Ajouter
			</div>
		</div>}
		{onPrint && <div 
			onClick={onPrint} 
			className='mx-1 cursor-pointer flex px-5 bg-red-500 text-white flex py-2 rounded-[20px]'>
			<div className='flex items-center'>
				<MdOutlineLocalPrintshop className='text-xl lg:text-2xl lg:pr-2'/>
			</div>
			<div className='items-center hidden lg:flex'>
				Imprimer
			</div>
		</div>}
	</>
}