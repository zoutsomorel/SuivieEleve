// react
import {useRef,useState,useEffect} from 'react';
import { useQueryState } from "nuqs";


export default function Menu_show_plus_over({icon,label,subMenu=[],indexPage}){

	let [show_menu,setShow_menu]=useState(false);
	const [url,setUrl]=useQueryState('url',{defaultValue:'1'});
	const [numPage,setNumPage]=useQueryState('page', { defaultValue: 0 });

	// useRef
	const div_menu=useRef<HTMLDivElement>(null);
	const div_sub_menu=useRef<HTMLDivElement>(null);

	// useEffect
	useEffect(()=>{
		const handleClickOutside = (event) => {
			if(
				div_menu.current && !div_menu.current.contains(event.target as Node) && 
	      		div_sub_menu.current && !div_sub_menu.current.contains(event.target as Node)
			){
	        	setShow_menu(false);
	      	}
	    };
	    document.addEventListener("mouseover", handleClickOutside);
	    return () => document.removeEventListener("mouseover", handleClickOutside);
	},[]);

	// handleEvent
	const plusMenu=()=>{
		setShow_menu(true)
		if(indexPage!=numPage) setNumPage(indexPage);
	}

	const handle_click_menu=(i)=>{
		setUrl(indexPage+''+(i+1))
	}
	return <>
		{(show_menu && !!subMenu.length) && (
			<div ref={div_sub_menu} className='py-5 shadow rounded-[10px] max-w-[200px] bg-white absolute top-[35px] mx-[-10px]'>
				{subMenu.map((item:any,i:number)=>( 
					<div onClick={()=>handle_click_menu(i)} 
						className={`
							${url==(indexPage.toString()+(i+1).toString())?'text-red-500':'hover:text-gray-400 border-gray-300'} 
							py-[10px] cursor-pointer border-b
						`}
					>
						<div className='px-2'>{item}</div>
					</div>
				))}
			</div>		
		)}
		<div 
			ref={div_menu}
			onMouseOver={plusMenu}
			onClick={()=>{
				plusMenu();
				if(!subMenu.length) setUrl(indexPage.toString());
			}} 
			className={`${url.split('')[0]==indexPage.toString()?'text-red-500':''} flex hover:text-blue-300 w-auto cursor-pointer`}
		>
			<div className='flex items-center px-1'>{icon}</div>
			<div className='flex items-center px-1'>{label}</div>
		</div>
		
	</>
}