import List_print from '../list-print'

export default function List_niveaux({
	data,label,label_excel
}){
	return <List_print
		titres={['Nom','Section']}
		data={data.map(e=>([e.nomNiveau,e.nomSection]))}
		label_excel={label_excel}
		label={label}
		className='h-[65vh]'
	/>
}