// react
import {useState,useEffect} from 'react'

// component
import Header_eleve from './header-eleve'


// eleve
import Form_eleve from '../form-eleve'

export default function Gestion_eleve({eleve}){
	const [page,setPage]=useState(0);
	return <>
		<Header_eleve page={page} setPage={setPage} eleve={eleve}>
			{page==0 && <center>
				<div 
					className='md:w-[500px] border-0  border-gray-300 rounded-[10px] p-2'
				><Form_eleve {...eleve}/></div>
			</center>}
		</Header_eleve>
	</>
}