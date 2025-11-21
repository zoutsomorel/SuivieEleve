import {useEffect,useState} from 'react'
import Popup from './popup'
import SelectSearch from './select'

function Component_filter({
	options,open
}){

	const [data,setDatas]=useState({});
	const setData=(att,value)=>setDatas(prev=>({...prev,[att]:value}))
	let condition='';
	let padding=0;
	if(open){
		for(let i=0;i<options.length;i++){
			let p=(i*50 + 200)
			if(data[i]) padding=p;
		}
	}

	return <div 
		style={{paddingBottom:padding+'px'}}
		className={`
			w-full ${condition}
		`}
	>
		{(options || []).map((e,i)=>(
			<div key={i} className={`${i%2==0?'mx-2':'mx-2'} my-2 inline-block max-w-[calc(45vw-35px)] md:max-w-[200px]`}>
				<SelectSearch
					value={e.value}
					label={e.label}
					options={e.options}
					setValue={e.setValue}
					onClick={(v)=>setData(i,v)}
					icon={e.icon}
				/>
			</div>	
		))}
	</div>
}

export default function Filter({
	options,setOpen,open,titre
}){

	const [w,setW]=useState(window.innerWidth);

	useEffect(()=>{
		const handleResize=()=>{
			let width=window.innerWidth;
			setW(width);
			if(width>=1000) setOpen(false);
		}
		handleResize();
		window.addEventListener('resize',handleResize)
		return ()=>{
			window.removeEventListener('resize',handleResize)
		}
	},[])

	return <>
		{w>=1000?<div className='text-end border-b border-gray-300 my-2'><Component_filter open={open} options={options}/></div>:''}
		<Popup open={open} onClose={()=>setOpen(false)} titre={titre || 'Filtre des eleves'}>
			<div className='max-w-[90vw] md:max-w-[500px] text-end'>
				<Component_filter open={open} options={options}/>
			</div>
		</Popup>
	</>

}