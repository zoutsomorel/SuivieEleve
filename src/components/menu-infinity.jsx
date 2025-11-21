// react
import {useState,useEffect,useRef} from 'react'

// icon
import { IoIosArrowForward } from "react-icons/io"

export default function Menu_infinity({menu}){

	const div_menu=useRef(null);
	const [scrollLeft,setSrollLeft]=useState('min');
	const [scroll,setScroll]=useState(false);
	const onScrollLeft=(state=1)=>{
		let w=div_menu.current.getBoundingClientRect().width;
		if(!div_menu.current) return;
		// console.log(scroll,div_menu.current.scrollWidth);
		let scroll=div_menu.current.scrollLeft+(state!=0?(state>0?(w-40):-(w-40)):0);
		// console.log(scroll,isState?(state!=0?(state>0?(w-40):-(w-40)):0):state);
		if(scroll<20){
			scroll=0;
			// alert('cool');
			setSrollLeft('min');
		}
		else if((scroll + w)>=div_menu.current.scrollWidth){
			scroll=div_menu.current.scrollWidth;
			// alert('cool')
			setSrollLeft('max');
		}
		else setSrollLeft('cool');
		div_menu.current.scrollTo({
			left: scroll,
			top: 0,
			behavior: 'smooth'
		});
	}
	const [x,setX]=useState(0);
	return <div className={`w-full flex`}>
		{scrollLeft!='min' && <div className='rounded-full flex items-center'><IoIosArrowForward
			onClick={()=>onScrollLeft(-1)}
			className='rotate-180 text-2xl pointer'
		/></div>}
		<div 
			ref={div_menu} 
			onTouchStart={(e)=>{setScroll(true)}}
			onTouchMove={(e)=>{setScroll(true)}}
			onTouchEnd={()=>{onScrollLeft(0);setTimeout(()=>setScroll(false),1000)}}
			className={`px-2 flex-1 flex justify-start ${scroll?'overflow-x-auto':'overflow-x-hidden'} transition-all duration-500`}>
			{menu.map((e,i)=><Menu {...e} pos={i}/>)}
		</div>
		{scrollLeft!='max' && <div 
			onClick={(e)=>{e.preventDefault();onScrollLeft(1);}}
			className='flex items-center'
		>
			<IoIosArrowForward
				className='text-2xl pointer'
			/>
		</div>}
	</div>

}

function Menu({icon,label,className='bg-[#f2f2f2]',pos,onClick}){

	return <div className={`inline-block p-2 ${pos%2==1?'mx-2':''} ${onClick?'cursor-pointer':''} rounded-full ${className}`}
		onClick={()=>{
			if(onClick) onClick(pos);
		}}
	>
		<div className='flex'>
			<div className='flex items-center px-1'>{icon}</div>
			<div className='flex items-center px-1 truncate'>{label}</div>
		</div>
	</div>

}