// useQuery
import { useQueryState } from "nuqs";

// schemas
import {type ItemMenuInterface} from '../lib/schemas/interfaceComponents.ts';

// icon
import { MdOutlineNavigateNext } from "react-icons/md";
import { FaCircle } from "react-icons/fa"

// store

export default function ItemMenu({icon,label,subMenu=[],indexPage,plusOption=true}:ItemMenuInterface){

	const [url,setUrl]=useQueryState('url',{defaultValue:'1'});
	const [numPage,setNumPage]=useQueryState('page', { defaultValue: 0 });

	// handleEvent
	const plusMenu=()=>{
		if(indexPage!=numPage) setNumPage(indexPage);
		// else setNumPage(url.split('')[0])
		// if(!plusOption) setUrl('1');
	}

	return <div className='w-auto'>

		{/*Partir des labels*/}
		<div 
			className={`hover:text-blue-500 flex cursor-pointer ${(url=='1' && indexPage==1)?'text-red-500':''}`} 
			onClick={()=>{
				plusMenu();
				if(!subMenu.length) setUrl(indexPage.toString());
			}}
			onMouseOver={plusMenu}
		>
			<div className='flex-1 p-2 flex items-center'>
				<div className='flex px-2 items-center'>{icon}</div>
				<div className='flex px-2 items-center'>{label}</div>
			</div>
			{plusOption && (<div 
				className='w-[30px] flex items-center' 
			>
				<MdOutlineNavigateNext
					className={`${(indexPage==numPage || url.indexOf(indexPage)==0 )?'rotate-90 ease-out-in':'rotate-0 ease-int-out'} text-xl transition-all duration-500 `}
				/>
			</div>)}
			{!plusOption && (<div 
				className='w-[30px] flex items-center ' 
			>
				<FaCircle className='text-[10px]'/>
			</div>)}
		</div>	

		{/*partir ou serons situe les sous menus*/}
		<div 
			className={`
				${(indexPage==numPage || url.indexOf(indexPage)==0 )?'max-h-[80vh] border-l-1 border-gray-300 ease-out-in':'max-h-[0px] ease-in-out'} w-[calc(100% - 10px)] 
				transition-all duration-500  overflow-y-hidden mx-[30px] m-[10px] 
			`}
		>
			{subMenu.map((item:string,i:number)=>(
				<div 
					key={i} 
					className={` py-1 px-5 text-start cursor-pointer ${url==(indexPage+''+(i+1))?'text-red-500 bold':'hover:text-gray-500'}`}
					onClick={()=>setUrl(indexPage+''+(i+1))}
				>
					{item}
				</div>
			))}
		</div>
	</div>
}