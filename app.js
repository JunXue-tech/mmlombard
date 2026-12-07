'use strict';
const posterFor = path => 'poster-' + path.split('/').pop().replace(/\.mp4$/, '.jpg');
const titles = {real:['Plain speech','Lombard speech'],replay:['Original recording','Phone'],deepfake:['Real Lombard reference','Wan-S2V']};
const kinds = {real:['Genuine','Genuine'],replay:['Original','Replay'],deepfake:['Genuine','Generated']};
function renderVideo(path,title,kind,isAttack){
 const figure=document.createElement('figure');figure.className='video-card';
 const heading=document.createElement('div');heading.className='video-heading';
 const h=document.createElement('h3');h.textContent=title;
 const badge=document.createElement('span');badge.className='badge'+(isAttack?' attack':'');badge.textContent=kind;heading.append(h,badge);
 const stage=document.createElement('div');stage.className='video-stage';
 const video=document.createElement('video');video.controls=true;video.playsInline=true;video.preload='none';video.poster=posterFor(path);video.src=path;video.setAttribute('aria-label',title+' video');
 video.addEventListener('play',()=>{document.querySelectorAll('video').forEach(v=>{if(v!==video)v.pause();});});
 const error=document.createElement('p');error.className='media-error';error.setAttribute('role','status');
 video.addEventListener('error',()=>{error.textContent='This clip could not be loaded. Try opening the video directly.';});
 stage.append(video);
 const caption=document.createElement('figcaption');caption.className='caption-row';
 const id=document.createElement('span');id.textContent='Sample · '+path.split('/').pop().split('_')[0].toUpperCase();
 const link=document.createElement('a');link.href=path;link.target='_blank';link.rel='noopener';link.textContent='Open video';
 caption.append(id,link);figure.append(heading,stage,caption,error);return figure;
}
async function init(){
 try{
 const response=await fetch('samples.json');if(!response.ok)throw new Error('Sample list unavailable');const data=await response.json();
 document.querySelectorAll('.demo').forEach(panel=>{
 const group=panel.dataset.group, samples=data[group], select=panel.querySelector('select'), pair=panel.querySelector('.pair'), choices=panel.querySelector('.choices');
 let active=samples[0].choices?Object.keys(samples[0].choices)[0]:null;
 samples.forEach((sample,index)=>{const option=document.createElement('option');option.value=String(index);option.textContent='Speaker '+sample.id.toUpperCase();select.append(option);});
 function render(){
 pair.querySelectorAll('video').forEach(v=>v.pause());const sample=samples[Number(select.value)];
 const right=sample.right||sample.choices[active];
 pair.replaceChildren(renderVideo(sample.left,titles[group][0],kinds[group][0],false),renderVideo(right,group==='real'?titles.real[1]:active,kinds[group][1],group!=='real'));
 if(choices)choices.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===active)));
 }
 if(choices)Object.keys(samples[0].choices).forEach(name=>{const button=document.createElement('button');button.type='button';button.textContent=name;button.setAttribute('aria-pressed',String(name===active));button.addEventListener('click',()=>{active=name;render();});choices.append(button);});
 select.addEventListener('change',render);render();
 });
 }catch(error){document.querySelectorAll('.pair').forEach(p=>{p.textContent='Unable to load samples. Please refresh the page.';p.setAttribute('role','alert');});console.error(error);}
}
init();
