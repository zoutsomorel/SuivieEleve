// react
import {useState} from 'react'

// icon
import { IoSearchOutline } from "react-icons/io5"

export default function Search({value,handleSearch,className,onClick}){

	const [is_focus,setIs_focus]=useState(false);

	return <div className={`${is_focus?'border-2 border-blue-500':'border border-gray-300'} flex w-full p-2 rounded-full ${className}`}>
		<div className='px-2 flex items-center w-[40px]'>
			<IoSearchOutline className='text-xl'/>
		</div>
		<div className='px-2 flex items-center flex-1 border-gray-300 border-l'>
			<input 
				onClick={(e)=>{if(onClick) onClick(e)}}
				onFocus={()=>setIs_focus(true)}
				onBlur={()=>setIs_focus(false)}
				value={value} 
				onChange={handleSearch} 
				className='w-full outline-none' 
				placeholder='Recherche'
			/>
		</div>
	</div>

}