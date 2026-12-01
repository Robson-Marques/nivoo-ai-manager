import * as fs from 'node:fs';
import * as path from 'node:path';

type GoogleLicense='OFL-1.1'|'Apache-2.0';
export interface ImportedGoogleFont {
  id:string;
  name:string;
  category:'sans'|'serif'|'mono';
  license:GoogleLicense;
  source:string;
  stack:string;
  files:{file:string;weight:string}[];
  availability:'optional-local';
}
interface GoogleCatalogEntry { id:string;name:string;license:GoogleLicense;sourcePath:string;source:string;installed:boolean; }
const ROOT=path.resolve(process.env.NIVOO_VISUAL_FONTS_ROOT??path.join(process.env.NIVOO_ARTIFACTS_ROOT??path.resolve(__dirname,'../../../data/artifacts'),'visual-fonts'));
const MANIFEST=path.join(ROOT,'google-fonts.json');
const API='https://api.github.com/repos/google/fonts/contents/';
const TREE='https://api.github.com/repos/google/fonts/git/trees/main?recursive=1';
let directories:{license:GoogleLicense;slug:string}[]|undefined;
let directoriesAt=0;
const json=async(url:string):Promise<any>=>{const r=await fetch(url,{headers:{accept:'application/vnd.github+json','user-agent':'nivoo-ai-manager-font-catalog'}});if(!r.ok)throw Error('Google Fonts respondeu '+r.status+'.');return r.json();};
function title(slug:string):string{return slug.split('-').map(x=>x?x[0].toUpperCase()+x.slice(1):x).join(' ');}
function idFor(license:GoogleLicense,slug:string):string{return 'google-'+(license==='OFL-1.1'?'ofl':'apache')+'-'+slug;}
function parseId(id:string):{license:GoogleLicense;slug:string}|null{const m=/^google-(ofl|apache)-([a-z0-9-]+)$/.exec(id);return m?{license:m[1]==='ofl'?'OFL-1.1':'Apache-2.0',slug:m[2]}:null;}
async function allDirectories():Promise<{license:GoogleLicense;slug:string}[]>{if(directories&&Date.now()-directoriesAt<3600000)return directories;const tree=await json(TREE);const seen=new Set<string>();directories=(Array.isArray(tree?.tree)?tree.tree:[]).filter((x:any)=>x.type==='tree'&&/^(ofl|apache)\/[^/]+$/.test(x.path)).map((x:any)=>{const [license,slug]=x.path.split('/');return {license:license==='ofl'?'OFL-1.1' as const:'Apache-2.0' as const,slug};}).filter((x:{license:GoogleLicense;slug:string})=>{const key=x.license+':'+x.slug;if(seen.has(key))return false;seen.add(key);return true;});directoriesAt=Date.now();return directories!;}
export async function searchGoogleFonts(query=''):Promise<{version:1;source:string;fonts:GoogleCatalogEntry[]}>{const original=query.trim().toLowerCase();const q=original.replace(/\s+/g,'-');const installed=new Set(importedGoogleFonts().map(x=>x.id));const list=await allDirectories();const fonts=list.filter(x=>!q||x.slug.includes(q)||title(x.slug).toLowerCase().includes(original)).slice(0,100).map(x=>{const id=idFor(x.license,x.slug);return {id,name:title(x.slug),license:x.license,sourcePath:x.license==='OFL-1.1'?'ofl/'+x.slug:'apache/'+x.slug,source:'https://github.com/google/fonts/tree/main/'+(x.license==='OFL-1.1'?'ofl/':'apache/')+x.slug,installed:installed.has(id)};});return {version:1,source:'https://github.com/google/fonts',fonts};}
export function importedGoogleFonts():ImportedGoogleFont[]{try{const raw=JSON.parse(fs.readFileSync(MANIFEST,'utf8'));return Array.isArray(raw?.fonts)?raw.fonts:[];}catch{return [];}}
export function googleFontRoot():string{return ROOT;}
export function importedGoogleFontFile(id:string):{path:string;family:string}|undefined{const font=importedGoogleFonts().find(x=>x.id===id);const file=font?.files[0]?.file;if(!font||!file||path.basename(file)!==file)return undefined;const filePath=path.join(ROOT,file);return fs.existsSync(filePath)?{path:filePath,family:font.name}:undefined;}
export async function previewGoogleFontFile(id:string):Promise<{bytes:Buffer;family:string}>{const ref=parseId(id);if(!ref)throw Error('Família Google Fonts inválida.');const dir=ref.license==='OFL-1.1'?'ofl':'apache';const files=await json(API+dir+'/'+ref.slug);if(!Array.isArray(files))throw Error('Pasta da fonte não encontrada.');const font=fontFile(files),metadata=files.find((x:any)=>x.name==='METADATA.pb');if(!font)throw Error('A família não trouxe arquivo de fonte reconhecível.');const meta=metadata?String(Buffer.from(await (await fetch(metadata.download_url)).arrayBuffer())):'';const name=metadataValue(meta,'name')??title(ref.slug);const response=await fetch(font.download_url);if(!response.ok)throw Error('Não foi possível obter o arquivo da fonte.');return {bytes:Buffer.from(await response.arrayBuffer()),family:name};}
export function removeImportedGoogleFont(id:string):ImportedGoogleFont{const fonts=importedGoogleFonts();const font=fonts.find(x=>x.id===id);if(!font)throw Error('Essa família não está instalada localmente.');const safe=id.replace(/[^a-z0-9-]/g,'-');for(const file of [...font.files.map(x=>x.file),safe+'-LICENSE.txt']){if(path.basename(file)!==file)continue;fs.rmSync(path.join(ROOT,file),{force:true});}writeManifest(fonts.filter(x=>x.id!==id));return font;}
function writeManifest(fonts:ImportedGoogleFont[]){fs.mkdirSync(ROOT,{recursive:true});const tmp=MANIFEST+'.tmp-'+process.pid;fs.writeFileSync(tmp,JSON.stringify({version:1,source:'https://github.com/google/fonts',fonts},null,2)+'\n');fs.renameSync(tmp,MANIFEST);}
function metadataValue(text:string,key:string):string|undefined{const m=new RegExp('(?:^|\\n)'+key+'\\s*:\\s*"([^"]+)"').exec(text);return m?.[1];}
function categoryOf(text:string):'sans'|'serif'|'mono'{const c=(metadataValue(text,'category')??'').toLowerCase();return c.includes('mono')?'mono':c.includes('serif')?'serif':'sans';}
function fontFile(files:any[]):any|undefined{const fonts=files.filter(x=>x.type==='file'&&/\.(ttf|otf)$/i.test(x.name));return fonts.find(x=>/\[.*\]|variable/i.test(x.name))??fonts.find(x=>/regular/i.test(x.name))??fonts[0];}
function licenseFile(files:any[]):any|undefined{return files.find(x=>x.type==='file'&&/^(OFL|LICENSE|LICENCE)(\.txt)?$/i.test(x.name));}
export async function importGoogleFont(id:string):Promise<ImportedGoogleFont>{const ref=parseId(id);if(!ref)throw Error('Família Google Fonts inválida.');const existing=importedGoogleFonts().find(x=>x.id===id);if(existing)return existing;const dir=ref.license==='OFL-1.1'?'ofl':'apache';const files=await json(API+dir+'/'+ref.slug);if(!Array.isArray(files))throw Error('Pasta da fonte não encontrada.');const font=fontFile(files),license=licenseFile(files),metadata=files.find((x:any)=>x.name==='METADATA.pb');if(!font||!license)throw Error('A família não trouxe arquivo de fonte e licença reconhecíveis.');const meta=metadata?String(Buffer.from(await (await fetch(metadata.download_url)).arrayBuffer())):'';const name=metadataValue(meta,'name')??title(ref.slug);const category=categoryOf(meta);const fontBytes=Buffer.from(await (await fetch(font.download_url)).arrayBuffer());const licenseBytes=Buffer.from(await (await fetch(license.download_url)).arrayBuffer());const safe=id.replace(/[^a-z0-9-]/g,'-');const fontName=safe+'.ttf',licenseName=safe+'-LICENSE.txt';fs.mkdirSync(ROOT,{recursive:true});fs.writeFileSync(path.join(ROOT,fontName),fontBytes,{flag:'wx'});fs.writeFileSync(path.join(ROOT,licenseName),licenseBytes,{flag:'wx'});const imported:ImportedGoogleFont={id,name,category,license:ref.license,source:'https://github.com/google/fonts/tree/main/'+dir+'/'+ref.slug,stack:'"'+name+'", system-ui, sans-serif',files:[{file:fontName,weight:'100 900'}],availability:'optional-local'};writeManifest([...importedGoogleFonts(),imported]);return imported;}
