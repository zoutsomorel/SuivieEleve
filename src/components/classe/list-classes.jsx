import {useState,useEffect} from 'react'
import List_print from '../list-print'

export default function List_classes({
	data,label,label_excel
}){
	const titre={	
		['Nom']:{value:'Nom',index:'nomClasse'},
		['Niveau']:{value:'Niveau',index:'nomNiveau'},
		['Section']:{value:'Section',index:'nomSection'},
		['Matiere']:{value:'Matiere',index:'matiere'},
	}
	// creer la liste des Classes
	const [champ,setChamp]=useState(['Nom','Niveau','Section']);
	const dataClasse=[];
	for(let i=0;i<data.length;i++){
		dataClasse[i]=[];
		for(let a of champ) dataClasse[i].push(titre[a].index=='matiere'?data[i][titre[a].index].map(e=>e.nomMatiere).join(' ,'):data[i][titre[a].index])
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
		{/*list des Classes*/}
		{!!champ.length && <List_print
			titres={champ}
			data={dataClasse}
			label_excel={label_excel}
			label={label}
		/>}
	</> 
}