import {useState,useEffect} from 'react'
import List_print from '../list-print'
import Menu_infinity from '../menu-infinity'

export default function List_eleves({
	data,label,label_excel
}){
	const titre={	
		['Matricule']:{value:'Matricule',index:'matricule'},
		['Nom']:{value:'Nom',index:'nomEleve'},
		['Prenom']:{value:'Prenom',index:'prenomEleve'},
		['Date.Nais']:{value:'Date.Nais',index:'dateNais'},
		['Lieu.Nais']:{value:'Lieu.Nais',index:'lieuxNais'},
		['Classe']:{value:'Classe',index:'nomClasse'},
		['Niveau']:{value:'Niveau',index:'nomNiveau'},
		['Section']:{value:'Section',index:'nomSection'},
		['Tuteur']:{value:'Tuteur',index:'nomTuteur'},
		['Tel Tuteur']:{value:'Tel Tuteur',index:'phoneTuteur'},
	}
	// creer la liste des eleves
	const [champ,setChamp]=useState(['Matricule','Nom','Prenom']);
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
		<div className='w-full text-start pb-2'>
			<div className='font-bold text-xl pb-2'>Menu visible</div>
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
		{/*list des eleves*/}
		{!!champ.length && <List_print
			titres={champ}
			data={dataEleve}
			label_excel={label_excel}
			label={label}
		/>}
	</> 
}