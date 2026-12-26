/* quale gioco provare: quello che contiene motore/, oppure GIOCO=percorso-della-cartella; dentro il motore, se manca, il modello */
const path=require('path'),fs=require('fs'),R=path.join(__dirname,'..'),su=path.join(R,'..');
const d=process.env.GIOCO?path.resolve(process.env.GIOCO):fs.existsSync(path.join(su,'gioco.json'))?su:path.join(R,'modello');
module.exports={file:path.join(d,'docs',JSON.parse(fs.readFileSync(path.join(d,'gioco.json'),'utf8')).file),web:path.join(d,'docs')};
