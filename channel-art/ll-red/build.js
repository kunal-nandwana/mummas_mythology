// node channel-art/build.js  -> writes compose.html (hero.png embedded so canvas isn't tainted)
const fs=require('fs'),d=__dirname;
const b=fs.readFileSync(d+'/hero.png').toString('base64');
fs.writeFileSync(d+'/compose.html',fs.readFileSync(d+'/compose.tpl.html','utf8').replace('<script>','<script>const HERO="data:image/png;base64,'+b+'";'));
