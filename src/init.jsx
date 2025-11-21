// react
	import {useEffect,useState} from 'react'

// component
	import Loader from './components/loader'

// api
	import Dossier_eleve_api,{crud_dossier_eleve} from './api/dossier-eleve-api'
	import Ecole_api from './api/ecole-api'
	import Annee_api from './api/annee-api'
	import {crud_eleve} from './api/eleve-api'
	import {crud_note} from './api/note-api'
	import {crud_classe} from './api/classe-api'
	import {crud_niveau} from './api/niveau-api'
	import {crud_section} from './api/section-api'
	import {crud_serie} from './api/serie-api'
	import {crud_role} from './api/role-api'
	import {crud_matiere} from './api/matiere-api'
	import {crud_groupe} from './api/groupe-api'
	import {crud_evaluation} from './api/evaluation-api'
	import {crud_enseignement} from './api/enseignement-api'
	import {crud_principal} from './api/principal-api'
	import Personnel_api,{crud_personnel} from './api/personnel-api'
	import onLine from './api/online'

const configs={
	idEcole:sessionStorage.getItem('idEcole') || '687d6268aaac859a449d824e',
	idAnnee:localStorage.getItem('idAnnee') || '6881234fa68eace1d6776ea3'
	// idAnnee:localStorage.getItem('idAnnee')|| '6881234fa68eace1d6776ea3'
}

export default function Init({children}){

	const [init,setInit]=useState(false);
	useEffect(()=>{
		(async ()=>{
			if((await onLine())){
				// fonction de mise a jour
				const MAJ=async (crud_depart,crud_fin,element)=>{
					// sauvegarder et en bd et modifier les dependances
					let depart=await crud_depart.indexDb.read('action','s');
					const maj=async (crud,id,_id)=>{
						let fin=await crud_fin.indexDb.read(element,id);
						for(let d of fin){
							let mod;
							if(Array.isArray(d[element])) mod=d[element].map(e=>e==id?_id:e);
							else mod=_id;
							await crud.indexDb.update('_id',d._id,{...d,[element]:mod})
						}
					}
					for(let e of depart){
						let {_id}=await crud_depart.save_to_server(e);
						if(!crud_fin) continue;
						if(Array.isArray(crud_fin)){
							for(let crud of crud_fin){
								if(crud) await maj(crud,e._id,_id);
							}
						}else await maj(crud_fin,e._id,_id)
					}

					// mettre a jour dans la bd
					depart=await crud_depart.indexDb.read('action','u');
					for(let d of depart) await crud_depart.save_to_server(d);
				}

				// mise a jour des eleves
				await MAJ(crud_eleve,crud_dossier_eleve,'idEleve');
				// mise a jour de la section
				await MAJ(crud_section,[crud_niveau,crud_matiere,crud_groupe],'idSection');
				// mise a jour du niveau
				await MAJ(crud_niveau,crud_classe,'idNiveau')
				// mise a jour de la matiere
				await MAJ(crud_matiere,[crud_classe,crud_enseignement],'idMatiere');
				// mise a jour de la classe
				await MAJ(crud_classe,[crud_dossier_eleve,crud_enseignement],'idClasse');
				// mise a jour du groupe
				await MAJ(crud_groupe,crud_enseignement,'idGroupe')
				// mise a jour du dossier de l'eleve
				await MAJ(crud_dossier_eleve,crud_note,'idDossierEleve');
				// mise a jour de l'evaluation
				await MAJ(crud_evaluation,crud_note,'idEvaluation');
				// mise a jour de l'enseignement
				await MAJ(crud_enseignement,crud_note,'idEnseignement');
				// mise a jour des notes
				await MAJ(crud_note);
				// await MAJ(crud_dossier_eleve);
				// initier
				const ecole=await Ecole_api.read_ecole(configs.idEcole);
				const annee=await Annee_api.read_annee(configs.idAnnee);
				await Promise.all([
					crud_matiere.push_cache(ecole.matiere || [],false,true),
					crud_section.push_cache(ecole.section || [],false,true),
					crud_niveau.push_cache(ecole.niveau || [],false,true),
					crud_role.push_cache(ecole.role || [],false,true),
					crud_serie.push_cache(ecole.serie || [],false,true),
					crud_groupe.push_cache(ecole.Groupe || [],false,true),
					crud_classe.push_cache(ecole.classe || [],false,true),
					crud_evaluation.push_cache(ecole.Evaluation || [],false,true),
					crud_enseignement.push_cache(annee.enseignement || [],false,true),
					crud_principal.push_cache(annee.Principal || [],false,true),
					Personnel_api.read_all_personnel(false)
				])
			}
			setInit(true);
		})()
	},[]);

	return <>
		{init && <>{children}</>}
		{!init && <Loader/>}
	</>
}