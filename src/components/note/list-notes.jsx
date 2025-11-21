import List_print from '../list-print'

export default function List_notes({
	data,label,label_excel
}){
	return <List_print
		titres={['Matricule','Nom et prenom','Note']}
		data={data}
		label_excel={label_excel}
		label={label}
		className='h-[65vh]'
	/>
}