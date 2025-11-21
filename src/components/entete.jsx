import {useState,useEffect} from 'react'
import react from '../assets/react.svg'
import Ecole_api from '../api/ecole-api'

export default function Entete({className=''}){
    const [ecole,setEcole]=useState({});
    useEffect(()=>{
        Ecole_api.read_ecole().then(data=>setEcole(data));
    },[]);
    return <div className={`flex w-full ${className} text-[13px] items-center`}>
        <div className='flex-1 justify-center flex text-center'>
            Republique du cameroun<br/>
            *******************<br/>
            Paix-Travail-Patrie<br/>
            *******************<br/>
            {ecole.nomEcole || '.............'}<br/>
           {ecole.addressEcole?(<>
                *******************<br/>
                {ecole.addressEcole}
            </>):''}
        </div>
        <div className='flex justify-center w-[80px] h-full items-center'>
            <img src={ecole.logo || react} className='w-[70px] h-[70px]'/>
        </div>
        <div className='flex-1 justify-center flex text-center'>
             Republic of cameroon<br/>
            *******************<br/>
            Peace-Work-Fatherland<br/>
            *********************<br/>
            {ecole.nomEcole || '..............'}<br/>
            {ecole.addressEcole?(<>
                *******************<br/>
                {ecole.addressEcole}
            </>):''}
        </div>
    </div>
}