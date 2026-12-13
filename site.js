'use strict';
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));

const menu = one('.menu');
const nav = one('nav');
function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => showMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

const photos = all('.photos img');
const captions = ['Mower concept', 'Phone mapping concept', 'Low view concept'];
let slide = 0;
function advance(step) {
  slide = (slide + step + photos.length) % photos.length;
  photos.forEach((photo, i) => {
    photo.classList.toggle('current', i === slide);
    photo.setAttribute('aria-hidden', String(i !== slide));
  });
  one('#caption').textContent = captions[slide];
  one('#number').textContent = String(slide + 1).padStart(2, '0');
  one('.meter b').style.transform = 'translateX(' + slide * 100 + '%)';
}
all('.controls button').forEach((button, i) => {
  button.onclick = () => advance(i ? 1 : -1);
});
one('.hero').addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') advance(e.key === 'ArrowRight' ? 1 : -1);
});
let firstTouch;
one('.hero').addEventListener('touchstart', e => {firstTouch = e.touches[0]}, {passive:true});
one('.hero').addEventListener('touchend', e => {
  if (!firstTouch || e.touches.length) return;
  const dx = e.changedTouches[0].clientX - firstTouch.clientX;
  const dy = e.changedTouches[0].clientY - firstTouch.clientY;
  if (Math.abs(dx) > Math.max(60, Math.abs(dy) * 2)) advance(dx > 0 ? -1 : 1);
  firstTouch = null;
});

const measures = [
  { title: 'Frames passing geometry checks', counts: [12, 19], total: 90,
    note: '7 more frames passed. Coverage stayed at 5 of 15 segments.' },
  { title: 'Segments with at least one passing frame', counts: [5, 5], total: 15,
    note: 'Both searches covered the same five segments. Each segment contains six adjacent frames.' }
];
const switches = all('.switch button');
switches.forEach((button, i) => {
  button.onclick = () => {
    const m = measures[i];
    switches.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    one('#metric').textContent = m.title;
    all('.bar').forEach((bar, j) => {
      bar.querySelector('strong').textContent = m.counts[j] + ' / ' + m.total;
      bar.querySelector('b').style.width = m.counts[j] * 100 / m.total + '%';
    });
    one('#result').textContent = m.note;
  };
});

// Synthetic illustration. No site coordinates or captured footage are included.
const canvas = one('#yard');
const ctx = canvas.getContext('2d');
const stages = ['Phone path', 'Camera view', 'Fence update'];
const steps = all('.steps details');
steps.forEach((item, i) => item.addEventListener('toggle', () => {
  if (!item.open) return;
  steps.forEach(other => {if (other !== item) other.open = false});
  draw(i);
}));

function draw(stage) {
  one('#layer').textContent = stages[stage];
  canvas.setAttribute('aria-label', 'Illustrative yard map highlighting ' + stages[stage].toLowerCase());
  let seed = 59;
  function rand() {seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296}
  const lime = '#c0fc55';
  const project = (x, y, z = 0) => [500 + x * 1.06 - y * .86, 493 + x * .49 + y * .59 - z];
  function line(points, color, width = 2, dash = []) {
    ctx.beginPath();
    points.forEach((p, i) => i ? ctx.lineTo(...project(...p)) : ctx.moveTo(...project(...p)));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
  }
  function dot(x,y,z,color,size) {
    const [a,b] = project(x,y,z);
    ctx.fillStyle = color;
    ctx.fillRect(a,b,size,size);
  }
  ctx.clearRect(0,0,1000,920);
  for (let i=-440;i<=440;i+=40) {
    line([[-470,i],[470,i]],'#c5e1b011',1);
    line([[i,-470],[i,470]],'#c5e1b011',1);
  }
  const corner = [[-235,-213],[235,-213],[235,213],[-235,213],[-235,-213]];
  line(corner,'#d7f0c967',2);
  for(let i=0;i<19500;i++){
    const x = rand()*470-235, y = rand()*426-213;
    dot(x,y,rand()*6,rand()>.5?'#b4d49252':'#6aa14d4f',rand()*2.2+1);
  }
  function fence(x1,x2,y,col) {
    for(let x=x1;x<=x2;x+=20) line([[x,y],[x,y,46]],col,4);
    for(const z of [17,39]) line([[x1,y,z],[x2,y,z]],col,3);
  }
  fence(-235,-95,-210,'#d0dcc28a');
  fence(5,225,-210,'#d0dcc28a');
  if(stage===2) fence(-95,5,-210,'#ffb666');
  const route = [[-50,-200],[-50,-75],[90,-75],[148,-45],[148,105],[110,142],[-85,142],[-133,96],[-133,-35],[-50,-75]];
  if(stage===1){
    const triangle=[[-54,70],[-168,-192],[89,-189]];
    ctx.beginPath();
    triangle.forEach(p=>ctx.lineTo(...project(...p)));
    ctx.fillStyle='#c0fc553f';
    ctx.fill();
    line([triangle[1],triangle[0],triangle[2]],lime,2);
  } else {
    line(route,stage===0?lime:'#c0fc5566',4,[12,9]);
  }
  const trees=[[-169,-126,1.04],[140,-130,.8],[-194,55,.74],[43,22,.95],[211,161,.68]];
  for(const [x,y,s] of trees){
    for(let n=0;n<1000;n++){
      const z=rand()*125*s;
      dot(x+(rand()-.5)*16+z*.098,y+(rand()-.5)*16,z,'#dfd5a694',2.2);
    }
    for(let n=0;n<7500;n++){
      const a=rand()*Math.PI*2,b=rand()*2-1;
      const r=Math.sqrt(1-b*b)*Math.cbrt(rand())*83*s*(1+.1*Math.sin(5*a));
      const color=b>.53?'#e4fbbbba':b>-.15?'#b9d9859e':'#87b16877';
      dot(x+Math.cos(a)*r,y+Math.sin(a)*r,(151+b*78)*s,color,rand()*3+1);
    }
  }
  const markers = [[[-50,-200,'START'],[148,105,'PHONE']], [[-54,70,'MOWER'],[-46,-210,'GATE']], [[-45,-210,'NEW FENCE']]];
  for(const [x,y,label] of markers[stage]){
    const [px,py]=project(x,y);
    ctx.setLineDash([]);
    ctx.strokeStyle = stage===2?'#ffb666':lime;
    ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(px,py,21,12,0,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=ctx.strokeStyle;
    ctx.beginPath();ctx.arc(px,py,6,0,Math.PI*2);ctx.fill();
    line([[x,y,12],[x,y,87]],ctx.strokeStyle);
    ctx.font='bold 20px monospace';
    const width=ctx.measureText(label).width+32;
    ctx.fillStyle='#10190f';
    ctx.fillRect(px-width/2,py-128,width,41);
    ctx.fillStyle=ctx.strokeStyle;
    ctx.textAlign='center';
    ctx.fillText(label,px,py-100);
  }
}
draw(0);
