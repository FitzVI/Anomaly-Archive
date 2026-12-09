import {planets} from '../content/solar-system.mjs?v=kestrel-map';

export function mountSolarSystem(host,{prefix='',sitesOn,searchWorld}={}){
 const view=document.querySelector('#solar-system-template').content.cloneNode(true);
 for(const element of view.querySelectorAll('[id]'))element.id=prefix+element.id;
 const section=view.querySelector('section');
 section.setAttribute('aria-labelledby',prefix+'solar-system-title');
 const chart=view.querySelector('.orbital-chart');
 const index=view.querySelector('.planet-index');
 const detail=view.querySelector('.planet-profile');
 const name=detail.querySelector('h3');
 const type=detail.querySelector('.planet-type');
 const bio=detail.querySelector('.planet-bio');
 const locations=view.querySelector('.planet-case-links');
 host.replaceChildren(view);

 let selected=planets.find(planet=>planet.featured);

 function renderLocations(planet){
  if(!sitesOn)return;
  locations.replaceChildren();
  locations.hidden=false;
  const heading=document.createElement('h4');
  heading.textContent='Known case locations';
  locations.append(heading);
  const sites=sitesOn(planet.name);
  if(sites.length){
   const list=document.createElement('ul');
   for(const site of sites){
    const item=document.createElement('li');
    item.textContent=site;
    list.append(item);
   }
   locations.append(list);
  }else{
   const empty=document.createElement('p');
   empty.textContent='Your investigations have no locations on this world.';
   locations.append(empty);
  }
  const search=document.createElement('button');
  search.type='button';
  search.textContent='Search records on '+planet.name;
  search.onclick=()=>searchWorld(planet.name);
  locations.append(search);
 }

 function selectPlanet(world){
  selected=planets.find(planet=>planet.name===world)||selected;
  name.textContent=selected.name;
  type.textContent=selected.type;
  bio.textContent=selected.bio;
  detail.style.setProperty('--planet-color',selected.color);

  for(const button of [...chart.querySelectorAll('button'),...index.children]){
   button.setAttribute('aria-pressed',String(button.dataset.planet===selected.name));
  }
  renderLocations(selected);
 }

 function planetButton(planet,className){
  const button=document.createElement('button');
  button.type='button';
  button.className=className;
  button.dataset.planet=planet.name;
  button.setAttribute('aria-controls',detail.id);
  button.style.setProperty('--planet-color',planet.color);
  button.addEventListener('click',()=>selectPlanet(planet.name));
  return button;
 }

 for(const planet of planets){
  const ring=document.createElement('div');
  ring.className='orbit-ring';
  ring.setAttribute('aria-hidden','true');
  ring.style.setProperty('--orbit-diameter',planet.radius*2+'%');
  chart.append(ring);

  const radians=planet.bearing*Math.PI/180;
  const marker=planetButton(planet,'planet-marker');
  marker.setAttribute('aria-label','View '+planet.name);
  marker.classList.toggle('ringed-planet',Boolean(planet.rings));
  marker.style.setProperty('--planet-x',50+planet.radius*Math.cos(radians)+'%');
  marker.style.setProperty('--planet-y',50+planet.radius*Math.sin(radians)+'%');
  marker.style.setProperty('--planet-size',planet.size+'px');
  chart.append(marker);

  const entry=planetButton(planet,'planet-entry');
  entry.textContent=planet.name;
  index.append(entry);
 }

 selectPlanet();
 return selectPlanet;
}
