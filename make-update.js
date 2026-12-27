// node make-update.js 1.0.1 "바뀐 점"  -> dist/update.json
const fs=require('fs'),c=require('crypto'),[,,version,notes='']=process.argv,html=fs.readFileSync('src/index.html','utf8');
if(!/^\d+\.\d+\.\d+$/.test(version||''))throw Error('version');fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/update.json',JSON.stringify({version,notes,sha256:c.createHash('sha256').update(html).digest('hex'),html}));
