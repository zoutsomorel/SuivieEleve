// react
import {useState,useEffect,memo} from 'react'

// import { EnteteEcole } from '../../impression/impressionEleve'
// import logo from '../../../../assets/react.svg'
// api
import Ecole_api from '../../api/ecole-api'
import Annee_api from '../../api/Annee-api'
import { configs } from '../../api/eleve-api'
import Bulletin_api from '../../api/bulletin-api'
import Principal_api from '../../api/principal-api'
import Classe_api from '../../api/classe-api'
import Enseignement_api from '../../api/enseignement-api'

// element
import Entete from '../Entete';
import Info from './Info';
import BulletinEval from './BulletinEval';
import BulletinTrim from './BulletinTrim';
import BulletinAnn from './BulletinAnn';
import { evaluatio } from '../../bulletin'

export function mention(note){

	if(note>=0 && note<2) return 'Null';
	if(note>=2 && note<4) return 'Tres mediocre';
	if(note>=4 && note<6) return 'Mediocre';
	if(note>=6 && note<8) return 'Tres Faible';
	if(note>=8 && note<10) return 'Faible';
	if(note>=10 && note<12) return 'Passable';
	if(note>=12 && note<14) return 'Assez bien'
	if(note>=14 && note<16) return 'Bien'
	if(note>=16 && note<18) return 'Tres bien'
	if(note>=18 && note<20) return 'Excellent'
	else return 'Parfait'

}

function Bulletin(
	{eleve,ecole,annee}
){
	
	return <center><div className='w-full overflow-x-auto'>
		<div className='w-[794px] print:h-[1070px] p-5 block'>
			<Entete/>
			<br/>
			<Info eleve={eleve}/>
			{/* <EnteteEcole
				nameEcole1='Lycee Bilingue de Ngaoundere'
				nameEcole2='Gouvernement Bingual of Ngaoundere'
				logo={logo}
			/> */}
			<div className='font-bold text-2xl py-5 text-center'>
				Bulletin {eleve.nomEval || ''} /{(eleve.annee || 0)}-{(eleve.annee || 0)+1}
			</div>
			{(eleve.nomEval || '').indexOf('Evaluation')!=-1 && <BulletinEval eleve={eleve}/>}
			{(eleve.nomEval || '').indexOf('Trimestre')!=-1 && <BulletinTrim eleve={eleve}/>}
			{(eleve.nomEval || '').indexOf('Annuelle')!=-1 && <BulletinAnn eleve={eleve}/>}
		</div>
	</div></center>

}
export default memo(Bulletin, (prev, next) => {
    return prev.eleve._id === next.eleve._id
        && prev.eleve.updatedAt === next.eleve.updatedAt;
});

// export default memo(Bulletin);