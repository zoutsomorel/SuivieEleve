// component
import Form_connexion from './components/form-connexion'

export default function Connexion({children}){
	let {_id}=JSON.parse(sessionStorage.getItem('personnel') || '{}');
	return <>
		{_id && <>{children}</>}
		{!_id && <Form_connexion/>}
	</>
}