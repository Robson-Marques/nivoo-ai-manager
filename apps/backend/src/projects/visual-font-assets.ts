import * as fs from 'node:fs';
import * as path from 'node:path';
import { parseVisualProfile } from './visual-profile';
import { writeSessionContextFile } from '../common/session-context-file';
import { googleFontRoot, importedGoogleFonts } from './google-fonts';
type FontAsset={id:string;family:string;files:[string,string][];license:string};
const BASE_FONTS:FontAsset[]=[{"id":"inter","family":"Inter","files":[["inter.ttf","100 900"]],"license":"inter-OFL.txt"},{"id":"manrope","family":"Manrope","files":[["manrope.ttf","200 800"]],"license":"manrope-OFL.txt"},{"id":"ibm-plex-sans","family":"IBM Plex Sans","files":[["ibm-plex-sans.ttf","100 700"]],"license":"ibm-plex-sans-OFL.txt"},{"id":"ibm-plex-serif","family":"IBM Plex Serif","files":[["ibm-plex-serif-400.ttf","400"],["ibm-plex-serif-600.ttf","600"]],"license":"ibm-plex-serif-OFL.txt"},{"id":"ibm-plex-mono","family":"IBM Plex Mono","files":[["ibm-plex-mono.ttf","400"]],"license":"ibm-plex-mono-OFL.txt"}];
function fontAssets():FontAsset[]{return [...BASE_FONTS,...importedGoogleFonts().map(f=>({id:f.id,family:f.name,files:f.files.map(x=>[x.file,x.weight] as [string,string]),license:f.id+'-LICENSE.txt'}))];}
/** Only selected and validated fonts, copied as original binaries with licenses.
 * No CDN, package install, network or base64 in the prompt. */
export function visualFontAssetsContext(profile:unknown,worktree?:string,target='templates-nivoo/visual-fonts/'):string[]{
  if(!worktree)return [];
  let p;try{p=parseVisualProfile(profile);}catch{return [];}
  const selected=new Set(Object.values(p?.fonts??{}));
  const fonts=fontAssets().filter(font=>selected.has(font.id));
  if(!fonts.length){if(target!=='templates-nivoo/visual-fonts/')writeSessionContextFile(worktree,target+'fonts.css','/* Fontes do sistema, sem download. */\n');return [];}
  const staticRoot=path.resolve(__dirname,'../../../web/public/visual-fonts');
  const dynamicRoot=googleFontRoot();
  const css:string[]=[];
  for(const font of fonts){
    const root=font.id.startsWith('google-')?dynamicRoot:staticRoot;
    const names=[...font.files.map(([file])=>file),font.license];
    if(names.some(name=>!fs.existsSync(path.join(root,name))))return ['Fontes selecionadas: ativos locais indisponíveis; não declare que a fonte original está aplicada.'];
  }
  for(const font of fonts){
    const root=font.id.startsWith('google-')?dynamicRoot:staticRoot;
    for(const [file,weight] of font.files){
      writeSessionContextFile(worktree,target+file,fs.readFileSync(path.join(root,file)));
      css.push('@font-face{font-family:"'+font.family+'";src:url("./'+file+'") format("truetype");font-weight:'+weight+';font-style:normal;font-display:swap}');
    }
    writeSessionContextFile(worktree,target+font.license,fs.readFileSync(path.join(root,font.license)));
  }
  writeSessionContextFile(worktree,target+'fonts.css',css.join('\n')+'\n');
  return ['Fontes originais OFL selecionadas disponíveis em contexto/'+target+' (fonts.css, TTF e licenças). Copie somente os ativos necessários ao frontend real, preserve as licenças e use as famílias escolhidas; sem CDN.'];
}
