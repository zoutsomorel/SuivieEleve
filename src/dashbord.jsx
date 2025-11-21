// react
import {Fragment,useState,useEffect} from 'react';

// components
import Menu_page from './components/menu-page'

// api
import Ecole_api from './api/ecole-api';
import Annee_api from './api/annee-api';


function Div({titre,children}){

	return <div className='bg-[#f8f8f8] overflow-y-scroll text-center w-full border border-gray-300 rounded-[20px] min-h-[100px] max-h-[250px] p-5'>
		<div className='absolute px-2 py-2 my-[-45px] mx-[20px] bg-gradient-to-b p-5 from-[rgba(255,255,255)] to-[#f8f8f8] font-bold text-xl'>{titre}</div>
		{children}
	</div>

}

function Card({nom}){

	const isString=typeof(nom)=='string' || typeof(nom)=='number';
	if(isString) nom=(nom.toString() || '').split('');
	return <div className='inline-block my-5 mx-2'>
		<div className='table-cell align-middle font-bold shadow bg-gradient-to-l py-2 text-center px-2 from-[#C3E5F6] to-[#E6BCBC] rounded-[20px] h-[80px] w-[120px] break-word'>
			{isString?<>{nom.filter((e,i)=>i<20 && e).join('')} {nom.length>20?'...':''}</>:<>{nom}</>}
		</div>
	</div>

}

export default function Dashbord(){

	const [info,setInfo]=useState([]);
	const [isLastAnn,setIsLastAnn]=useState(false);

	useEffect(()=>{
		Promise.all([Ecole_api.read_ecole(),Annee_api.read_annee()]).then(async data=>{
			const [ecole,annee]=data;
			let inf=[];
			const listeAnnee=await Annee_api.liste_annee();
			console.log(listeAnnee);
			inf.push({
				titre:'ANNE SCOLAIRE ('+(listeAnnee || [] ).length+')',
				nom:listeAnnee.map(e=>e.annee)
			});

			inf.push({
				titre:'STATISTIQUE',
				nom:[<>Personnel {ecole.nbrPersonnel || 0} </>,,<>Eleve {ecole.nbrEleve || 0} </>,...['Enseignement','Principal'].map(e=>{
					let a=annee[e] || annee[e.toLowerCase()] || [];
					return <>{e} {a.length}</>
				})]
			});

			['Section','Niveau','Serie','Classe','Matiere','Groupe','Evaluation','Role'].forEach(e=>{
				inf.push({
					titre:e.toUpperCase()+' ('+(ecole[e.toLowerCase()] || ecole[e] || []).length+')',
					nom:(ecole[e.toLowerCase()] || ecole[e] || []).map((a)=>a['nom'+e])
				})
			});
			setInfo(inf);
			const {_id}=await Annee_api.get_last_annee_ecole();
			if(_id==annee._id) setIsLastAnn(true);
		})
	},[])
	return <>
		<Menu_page
			title={'Accueil'}
		/><br/><br/>
		<div className='px-5'>
			{info.map((e,i)=><Fragment key={i}>
				<Div titre={e.titre}>
					{(i==0 && !isLastAnn) && (<div className='inline-block my-5 mx-2'>
						<div 
							onClick={()=>{
								Annee_api.anneeSuivante();
							}}
							className='cursor-pointer rounded-[20px] shadow bg-white py-2 text-center px-2 w-[150px] h-[80px] inline-block table-cell align-middle align-center'>
							annee suivante<br/>
						</div>
					</div>)}
					{e.nom.map((a,j)=><Card key={j} nom={a}/>)}
				</Div>
				<br/><br/>
			</Fragment>)}
		</div>
	</>

}