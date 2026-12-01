import { apiBlob } from '../api';
export const LOCAL_FONTS=[{"id":"inter","family":"Inter","weights":[400,600]},{"id":"manrope","family":"Manrope","weights":[400,600]},{"id":"ibm-plex-sans","family":"IBM Plex Sans","weights":[400,600]},{"id":"ibm-plex-serif","family":"IBM Plex Serif","weights":[400,600]},{"id":"ibm-plex-mono","family":"IBM Plex Mono","weights":[400]}] as const;
export type FontState='loading'|'ready'|'failed';
export type FontStates=Record<string,FontState>;
const localLoads=new Map<string,Promise<FontState>>();
export async function loadVisualFont(font:{family:string;weights?:readonly number[]}):Promise<FontState>{
  if(!document.fonts)return 'failed';
  try{
    const faces=await Promise.all((font.weights??[400,600]).map(weight=>document.fonts.load(weight+' 16px "'+font.family+'"','Clientes • Visão geral · ação 123')));
    return faces.every(list=>list.length>0&&list.every(face=>face.status==='loaded'))?'ready':'failed';
  }catch{return 'failed';}
}
export function loadImportedVisualFont(font:{id:string;family:string}):Promise<FontState>{
  const existing=localLoads.get(font.id);if(existing)return existing;
  const pending=(async():Promise<FontState>=>{
    if(!document.fonts||typeof FontFace==='undefined')return 'failed';
    try{
      const blob=await apiBlob('/projects/visual-typography/google-catalog/'+encodeURIComponent(font.id)+'/file');
      const face=new FontFace(font.family,'url('+URL.createObjectURL(blob)+')',{weight:'100 900',style:'normal'});
      await face.load();document.fonts.add(face);return 'ready';
    }catch{return 'failed';}
  })();
  localLoads.set(font.id,pending);return pending;
}
const previewLoads=new Map<string,Promise<FontState>>();
export function previewGoogleVisualFont(font:{id:string;family:string}):Promise<FontState>{
  const key='preview:'+font.id;
  const existing=previewLoads.get(key);if(existing)return existing;
  const pending=(async():Promise<FontState>=>{
    if(!document.fonts||typeof FontFace==='undefined')return 'failed';
    try{
      const blob=await apiBlob('/projects/visual-typography/google-catalog/'+encodeURIComponent(font.id)+'/preview');
      const url=URL.createObjectURL(blob);const face=new FontFace(font.family,'url('+url+')',{weight:'100 900',style:'normal'});
      await face.load();document.fonts.add(face);URL.revokeObjectURL(url);return 'ready';
    }catch{return 'failed';}
  })();
  previewLoads.set(key,pending);return pending;
}
