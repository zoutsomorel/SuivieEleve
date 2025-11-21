import {useState,useEffect} from 'react'
import { IoSearchOutline } from "react-icons/io5"

// component
import {use_context} from './provider'
import Show_menu from './Show_menu'
import Search_result from './search_result'
import Popup from './popup'

// icon
import {FaFilter} from 'react-icons/fa'

export default function Menu_page({
	handleSearch,search,title,
	children,className='',data_result,
	onClick_result_search,icon,show_search,setShow_search,setOpen,title_search
}){

	let [w,setW]=useState(window.innerWidth);
	useEffect(()=>{
		const handleResize=()=>{
			let width=window.innerWidth;
			setW(width);
		}
		handleResize();
		window.addEventListener('resize',handleResize)
		return ()=>{
			window.removeEventListener('resize',handleResize)
		}
	},[])

	
	return <div className='sticky top-0 z-[10]'>
		<div className={`flex items-center z-[10] w-full ${className} py-[10px] shadow bg-white`}>
			<Show_menu />
			<div className={`flex max-w-[200px] font-bold text-3xl px-2`}>
				{title}
			</div>
			<div className='lg:flex hidden flex-1 px-2 justify-end'>
				{handleSearch && <Search_result 
					handleSearch={handleSearch}
					className={`${className}`}
					search={search}
					data={data_result}
					onClick={onClick_result_search}
					icon={icon}
					w={'w-[300px]'}
				/>}
			</div>
			<div className={`flex items-center justify-end flex-1 lg:flex-0`}>
				{(w<1000 && setOpen) && <div 
					onClick={()=>setOpen(true)}
					className='cursor-pointer flex bg-[#aaa] text-white rounded-full mx-1 px-5 py-2 items-center'
				>
					<div className='px-1'><FaFilter className=''/></div>
				</div>}
				{children}
			</div>
		</div>
		<div className='lg:hidden flex flex-1 px-2 justify-end my-1'>
			{handleSearch && <Search_result 
				handleSearch={handleSearch}
				className={`${className} bg-white`}
				search={search}
				data={data_result}
				onClick={onClick_result_search}
				icon={icon}
				w={'md:w-[300px] w-[50%]'}
			/>}
		</div>
		{/*<Popup open={show_search} onClose={()=>setShow_search(false)} titre={title_search || 'Recherche'}>
			
		</Popup>*/}
	</div>
}