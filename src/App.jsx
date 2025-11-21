import './App.css'
import { useState } from 'react'
import {use_context} from './components/provider'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import Header from './header'
import Init from './init'
import Principal from './principal'

// page
import Eleve from './eleve'
import Classe from './classe'
import Section from './section'
import Niveau from './niveau'
import Matiere from './matiere'
import Serie from './serie'
import Role from './role'
import Personnel from './personnel'
import Groupe from './groupe'
import Enseignement from './enseignement'
import Evaluation from './evaluation'
import Note from './note'
import Page_bulletin from './bulletin'
import Dashbord from './dashbord'
import Connexion from './connexion'

function App() {
  const {page}=use_context();
  return <Connexion><Init>
    <Header>
      {page==0 && <Dashbord/>}
      {page==1 && <Page_bulletin/>}
      {page==2 && <Eleve/>}
      {page==3 && <Classe/>}
      {page==4 && <Section/>}
      {page==5 && <Niveau/>}
      {page==6 && <Matiere/>}
      {page==7 && <Serie/>}
      {page==8 && <Role/>}
      {page==9 && <Personnel/>}
      {page==10 && <Groupe/>}
      {page==11 && <Enseignement/>}
      {page==12 && <Evaluation/>}
      {page==13 && <Note/>}
      {page==14 && <Principal/>}
    </Header>
  </Init></Connexion>
}

export default App
