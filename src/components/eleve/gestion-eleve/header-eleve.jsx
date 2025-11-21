// react
import {useState} from 'react'
import Menu_infinity from '../../menu-infinity'

// icon
import { FaRegUserCircle } from "react-icons/fa"


export default function Header_eleve({
	page,eleve,children,setPage
}){
	return <><div className='sticky top-0 w-full py-2 border-gray-300 border-b'>
		<Menu_infinity
			menu={[
				{	
					className:`${page==0?'bg-black text-white':'bg-[#f2f2f2]'}`,
					icon:<FaRegUserCircle className='text-xl'/>,
					label:'Profil',
					onClick:()=>{setPage(0)}
				},
				{	
					className:`${page==1?'bg-black text-white':'bg-[#f2f2f2]'}`,
					icon:'cool',
					label:'Note',
					onClick:()=>{setPage(1)}
				},
				{	
					className:`${page==2?'bg-black text-white':'bg-[#f2f2f2]'}`,
					icon:'cool',
					label:'Bulletin',
					onClick:()=>{setPage(2)}
				},
				{	
					icon:'cool',
					label:'Presence'
				},
				{	
					icon:'cool',
					label:'genial'
				},
				{	
					icon:'cool',
					label:'genial'
				},
				{	
					icon:'cool',
					label:'genial'
				},
				{	
					icon:'cool',
					label:'genial'
				},
				{	
					icon:'cool',
					label:'genial'
				},
				{	
					icon:'cool',
					label:'genial'
				},
				{	
					icon:'cool',
					label:'genial'
				},
			]}
		/>
	</div>
	<div className='h-[calc(80vh-100px)] overflow-y-auto py-2'>
		{children}
	</div>
	</>
}