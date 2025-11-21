// image
import loader from '../assets/loader.gif'
import {createPortal} from 'react-dom'

export default function Loader({}){

	return createPortal(<div 
		className='z-[99999] bg-[rgba(255,255,255,0.6)] absolute left-0 top-0 w-full h-full flex items-center justify-center'>
		<img src={loader} alt={'chargement...'} className='h-[200px]'/>	
	</div>,document.body)

}