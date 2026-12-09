import {planets} from '../content/solar-system.mjs?v=kestrel-map';

const chart = document.querySelector('#orbital-chart');
const index = document.querySelector('#planet-index');
const detail = document.querySelector('#planet-profile');
const name = detail.querySelector('h3');
const type = detail.querySelector('.planet-type');
const bio = detail.querySelector('.planet-bio');

function selectPlanet(planet){
  name.textContent=planet.name;
  type.textContent=planet.type;
  bio.textContent=planet.bio;
  detail.style.setProperty('--planet-color',planet.color);

  for(const button of [...chart.querySelectorAll('button'),...index.children]){
    button.setAttribute('aria-pressed',String(button.dataset.planet===planet.name));
  }
}

function planetButton(planet,className){
  const button=document.createElement('button');
  button.type='button';
  button.className=className;
  button.dataset.planet=planet.name;
  button.setAttribute('aria-controls',detail.id);
  button.style.setProperty('--planet-color',planet.color);
  button.addEventListener('click',()=>selectPlanet(planet));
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

selectPlanet(planets.find(planet=>planet.featured));
