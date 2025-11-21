import {useState,useEffect} from 'react'
import List_print from '../list-print'
import Menu_infinity from '../menu-infinity'

export default function List_enseignements({
	data,label,label_excel
}){
	const titre={	
		['Nom classe']:{value:'Nom classe',index:'nomClasse'},
		['Nom Matiere']:{value:'Nom Matiere',index:'nomMatiere'},
		['Nom Groupe']:{value:'Nom Groupe',index:'nomGroupe'},
		['Enseignant']:{value:'Enseignant',index:'nomPersonnel'},
		['Coefficient']:{value:'Coefficient',index:'coefficient'},
	}
	// creer la liste des eleves
	const [champ,setChamp]=useState(['Nom classe','Nom Matiere','Nom Groupe','Enseignant','Coefficient']);
	const dataEleve=[];
	for(let i=0;i<data.length;i++){
		dataEleve[i]=[];
		for(let a of champ) dataEleve[i].push(titre[a].index=='dateNais'?(new Date(data[i][titre[a].index])).toLocaleDateString():data[i][titre[a].index])
	}
	// liste choix
	const list_choice=[];
	for(let i in titre) list_choice.push(titre[i].value);
	return <>
		{/*choisir les champs visible*/}
		<div className='w-full text-start'>
			<div className='font-bold text-xl'>Menu visible</div>
			<div className='flex overflow-y-auto py-2'>
				<Menu_infinity
					menu={list_choice.map((e,i)=>({
						label:`${e} ${champ.indexOf(e)!=-1?`(${champ.indexOf(e)+1})`:''}`,
						icon:<input 
							type='checkBox'
							className='cursor-pointer'
							defaultChecked={champ.some(a=>a==e)}
							onChange={(a)=>{
								if(a.currentTarget.checked) setChamp([...champ,e])
								else setChamp(champ.filter(p=>p!=e))
							}}
						/>
					}))}
				/>
			</div>
		</div>
		{/*list des eleves*/}
		{!!champ.length && <List_print
			titres={champ}
			data={dataEleve}
			label_excel={label_excel}
			label={label}
		/>}
	</> 
}