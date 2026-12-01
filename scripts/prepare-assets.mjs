import { cpSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

/** Kopiert vorhandene Bilder, Styles, Skripte und die unveränderte Live-Startseite in Astros public-Ordner. */
const root=process.cwd();
const publicDir=resolve(root,"public");
mkdirSync(publicDir,{recursive:true});
const images=resolve(root,"img");
if(existsSync(images)) cpSync(images,resolve(publicDir,"img"),{recursive:true});
for(const file of ["style.css","site.js","index.html"]){
 const source=resolve(root,file);
 if(existsSync(source)) cpSync(source,resolve(publicDir,file));
}
