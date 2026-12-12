import type {State} from './flight'
import {title,streetURL,schoolNames,type Atlas,type Front} from './atlas.ts'
import {reference,campusLabels} from './education.ts'
import {archiveKey} from './parcel-view.ts'
import {byParcel} from './home-references.ts'

interface Photo {fecha:string;proveedor:string}
const service='https://fotos.usig.buenosaires.gob.ar'
export function historyViewer(data:Atlas,pause:()=>void,current:()=>State,ui:Document=document){
  const el=(id:string)=>ui.getElementById(id)!
  const dialog=el('archive') as HTMLDialogElement
  const image=el('oldPhoto') as HTMLImageElement,status=el('photoStatus')
  const past=el('past'),prev=el('earlier'),next=el('later')
  let front:Front|undefined,photos:Photo[]=[],index=0,parcel='',street=''
  let request:AbortController|undefined
  function track(f:Front|undefined){
    if(front===f)return
    front=f
    past.hidden=!f
    if(f){
      // The photo belongs to the parcel, which may span several doors.
      const number=f[12]!==undefined?f[12]>>>1:data.posted?.[f[6]]??f[5]
      street=title(data.names[f[7]])+(number?' '+number:'')
      if(f[10]==='11-076-007'&&f[7]===355)street='Av. Santa Fe 1860'
      if(f[10]==='14-028-000A'&&f[7]===1248)street='Cochabamba 1414'
      if(f[10]==='2-033-005')street='Bolívar 263'
      if(f[10]==='2-035-001')street='Cabildo · Bolívar 65'
      if(f[6]===29446)street='Obelisco · Plaza de la República'
      el('parcelName').textContent=street+(f[10]?' · Archive':' · Street View')
    }
  }
  function change(step:number){
    index=(index+step+photos.length)%photos.length
    image.hidden=true;status.textContent='Loading photograph…'
    el('taken').textContent=photos[index].fecha
    el('pastCredit').textContent='USIG · '+photos[index].proveedor+' · '+parcel
    image.alt='Archived parcel photograph at '+street+' · '+photos[index].fecha
    image.onload=()=>{image.hidden=false;status.textContent=''}
    image.onerror=()=>{status.textContent='This photograph is unavailable.'}
    image.src=service+'/getFoto?smp='+encodeURIComponent(parcel)+'&i='+index+'&w=720&h=640'
  }
  async function show(){
    if(!front||dialog.open)return
    pause()
    const {x,z,yaw,pitch}=current()
    const comparison=el('comparison') as HTMLAnchorElement
    comparison.href=streetURL(x,z,yaw,pitch)
    parcel=archiveKey(front)
    el('pastTitle').textContent=street
    const id=data.redirects[front[6]]??front[6]
    const note=el('pastNote'),school=data.schools[id]
    const study=byParcel.get(front[10])
    note.hidden=!school&&!study
    if(school){
      const {label}=campusLabels(id,schoolNames(data.places[id][3],school),'')
      note.replaceChildren()
      const name=ui.createElement('strong')
      name.textContent=title(label)
      note.append(name)
      const cue=reference.get(id)?.[8]
      if(cue)note.append(cue)
    }else if(study){
      const name=ui.createElement('strong')
      name.textContent='Street View · '+study.seen
      note.replaceChildren(name,study.cue)
    }
    photos=[]
    el('taken').textContent=''
    el('pastCredit').textContent='USIG · Gobierno de la Ciudad de Buenos Aires · '+parcel
    prev.hidden=next.hidden=image.hidden=true
    status.textContent='Checking the city archive…'
    dialog.showModal()
    if(!parcel){
      el('pastCredit').textContent=''
      status.textContent='This entrance is approximate. No municipal photo parcel is linked.'
      return
    }
    const controller=request=new AbortController()
    try{
      // The public service wraps JSON in parentheses. Never execute the response.
      const result=await fetch(service+'/getDatosFotos?smp='+encodeURIComponent(parcel),{signal:controller.signal,referrerPolicy:'no-referrer'})
      if(!result.ok)throw Error('Archive offline')
      const raw=(await result.text()).trim()
      if(controller.signal.aborted)return
      photos=JSON.parse(raw.startsWith('(')?raw.slice(1,-1):raw)
      if(!Array.isArray(photos)||photos.length===0){
        status.textContent='No historical photographs are listed for this parcel.'
        return
      }
      index=0
      prev.hidden=next.hidden=photos.length<2
      change(0)
    }catch{
      if(!controller.signal.aborted)status.textContent='The archive requires an internet connection and may be temporarily unavailable.'
    }
  }
  dialog.onclose=()=>{
    request?.abort()
    image.onload=image.onerror=null
    image.removeAttribute('src')
    past.blur()
  }
  prev.onclick=()=>change(-1)
  next.onclick=()=>change(1)
  past.onclick=show
  el('leavePast').onclick=()=>dialog.close()
  return {track,dialog,show}
}

