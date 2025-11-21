import List_print from '../list-print'

export default function List_principals({
	data,label,label_excel
}){
	return <List_print
		titres={['Enseignant','Classe']}
		data={data.map(e=>([e.nomPersonnel,e.nomClasse]))}
		label_excel={label_excel}
		label={label}
		className='h-[65vh]'
	/>
}