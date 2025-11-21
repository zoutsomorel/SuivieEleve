import react from '../../assets/react.svg'

export default function Entete({nomEcole,addressEcole,logo,className=''}){
    
    return <div className={`flex w-full ${className} text-[13px]`}>
        <div className='flex-1 justify-center flex text-center'>
            Republique du cameroun<br/>
            *******************<br/>
            Paix-Travail-Patrie<br/>
            *******************<br/>
            {nomEcole || 'lyce bilingue de ngaoundere'}<br/>
           {addressEcole?(<>
                *******************<br/>
                {addressEcole}
            </>):''}
        </div>
        <div className='flex justify-center w-[80px]'>
            <img src={logo || react} className='w-[70px] h-[70px]'/>
        </div>
        <div className='flex-1 justify-center flex text-center'>
             Republic of cameroon<br/>
            *******************<br/>
            Peace-Work-Fatherland<br/>
            *********************<br/>
            {nomEcole || 'lyce bilingue de ngaoundere'}<br/>
            {addressEcole?(<>
                *******************<br/>
                {addressEcole}
            </>):''}
        </div>
    </div>
}