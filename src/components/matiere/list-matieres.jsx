import List_print from '../list-print'

export default function List_matieres({
	data,label,label_excel
}){
	return <List_print
		titres={['Nom','Section']}
		data={data.map(e=>([e.nomMatiere,(Array.isArray(e.section)?e.section:[e.section]).map(e=>e.nomSection).join(' ,')]))}
		label_excel={label_excel}
		label={label}
		className='h-[65vh]'
	/>
}