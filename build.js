// node build.js  →  gera index.html (o jogo inteiro). A versão fica em versao.json.
const fs=require("fs"),p=f=>fs.readFileSync(__dirname+"/src/"+f,"utf8");
const VERSAO=JSON.parse(fs.readFileSync(__dirname+"/versao.json","utf8")).nome;
const code=`"use strict";\nconst VERSAO=${JSON.stringify(VERSAO)};\n`+p("net.js")+p("art.js")+p("world.js")+p("letras.js")+p("game.js").replace('"use strict";\n',"")+p("aparelho.js")+p("sala.js")+p("sound.js")+p("share.js")+p("editor.js").replace("/*TELA*/",()=>p("editor-tela.js"))+"boot();";
if(/<\/script/i.test(code))throw Error("</script> no código");
const min=f=>JSON.stringify(JSON.parse(p(f))).replace(/</g,"\\u003c");
fs.writeFileSync(__dirname+"/index.html",p("template.html").replace("__PROJECT__",()=>min("default.json")).replace("__ASSETS__",()=>min("assets.json")).replace("__APARELHO__",()=>min("aparelho.json")).replace("__CODE__",()=>code).replace("__JSQR__",()=>p("jsqr.min.js")));
