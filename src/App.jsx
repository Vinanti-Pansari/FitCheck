import React, { useEffect, useState } from 'react';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import AppPage from './pages/AppPage';
import './App.css';

function App(){
  const getRoute=()=>window.location.hash.slice(1).split('/')[0] || 'home';
  const [route,setRoute]=useState(getRoute());
  useEffect(()=>{const onHash=()=>{setRoute(getRoute());window.scrollTo(0,0)};window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[]);
  switch(route){
    case 'about': return <About/>;
    case 'contact': return <Contact/>;
    case 'login': return <SignIn/>;
    case 'signup': return <SignUp/>;
    case 'app': case 'dashboard': return <AppPage/>;
    default: return <Home/>;
  }
}
export default App;
