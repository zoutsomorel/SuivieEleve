// react
import {useLayoutEffect,useRef,useState,useEffect} from 'react'

// component
import Search from './search'
import {use_context} from './provider'


export default function Search_result({className='',data,onClick,handleSearch,search,icon,w}){
	const {show_menu_lateral}=use_context();
	const [show_result,setShow_result]=useState(false);
	const ref=useRef(null);
	const [width,setWidth]=useState('');
	const handle_resize=()=>{
		if(ref.current){
			setWidth(ref.current.offsetWidth)
		}
	}
	const handle_click=(e)=>{
		 if (ref.current && !ref.current.contains(event.target)) {
            setShow_result(false);
        }
	}
	useLayoutEffect(()=>{
		handle_resize();
		window.addEventListener('resize',handle_resize)
		window.addEventListener('click',handle_click)
		// window.addEventListener('touchStart',handle_click)
	},[]);
	useEffect(()=>{
		setTimeout(()=>handle_resize(),500);
	},[show_menu_lateral])

	return <div ref={ref} className={`z-[99] relative ${w?w:'w-full'}`}>
		<Search 
			className={className}
			handleSearch={handleSearch}
			value={search}
			onClick={()=>setShow_result(true)}
		/>
		{(search && !!data.length && show_result) && <div 
			style={{width:`${width?width+'px':'auto'}`}} 
			className={`absolute py-2 shadow bg-white rounded-[10px] my-2 max-h-[200px] overflow-y-auto`}
		>
			{data.map((e,i)=>(
				<div
					onClick={()=>{
						if(onClick) onClick(e)
					}}
					key={i}
					className='my-2 flex p-2 items-center hover:bg-[#f2f2f2] cursor-pointer'
				>
					{icon && <div className='pr-[15px]'>{Array.isArray(icon)?icon[i]:icon}</div>} <div className='text-start flex-1 truncate'>{e.value}</div>
				</div>
			))}
		</div>}
	</div>
}