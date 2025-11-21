import {useState,useEffect} from 'react'
import List_print from '../list-print'

export default function List_personnels({
	data,label,label_excel
}){
	const titre={	
		['Nom']:{value:'Nom',index:'nomPersonnel'},
		['Role associés']:{value:'Role associés',index:'role'},
		['Niveaux d\'access']:{value:'Niveaux d\'access',index:'nivAccess'},
	}
	// creer la liste des Personnels
	const [champ,setChamp]=useState(['Nom','Role associés','Niveaux d\'access']);
	const dataPersonnel=[];
	for(let i=0;i<data.length;i++){
		dataPersonnel[i]=[];
		for(let a of champ) dataPersonnel[i].push((titre[a].index=='role' || titre[a].index=='nivAccess')?(data[i][titre[a].index].map(e=>(titre[a].index=='role'?e.nomRole:e)).join(' ,')):data[i][titre[a].index])
	}
	// liste choix
	const list_choice=[];
	for(let i in titre) list_choice.push(titre[i].value);
	return <>
		{/*choisir les champs visible*/}
		<div className='w-full text-start'>
			<div className='font-bold text-xl'>Menu visible</div>
			<div className='flex overflow-y-auto'>
				{list_choice.map((e,i)=>(
					<div
						key={i}
						className='max-w-[150px] inline-block m-2 bg-[#f2f2f2] p-2 rounded-full'
					>
						<div className='flex'>
							<div className='px-2'>
								<input 
									type='checkBox'
									className='cursor-pointer'
									defaultChecked={champ.some(a=>a==e)}
									onChange={(a)=>{
										if(a.currentTarget.checked) setChamp([...champ,e])
										else setChamp(champ.filter(p=>p!=e))
									}}
								/>
							</div>
							<div className='truncate flex-1 pr-2'>
								{e} {champ.indexOf(e)!=-1?<>({champ.indexOf(e)+1})</>:''}
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
		{/*list des Personnels*/}
		{!!champ.length && <List_print
			titres={champ}
			data={dataPersonnel}
			label_excel={label_excel}
			label={label}
		/>}
	</> 
}