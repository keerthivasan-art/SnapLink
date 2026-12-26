import {readFileSync,writeFileSync} from 'node:fs';
const scripts=['node_modules/react/umd/react.production.min.js','node_modules/react-dom/umd/react-dom.production.min.js','app.js'];
const inline=scripts.map(path=>'<script>\n'+readFileSync(path,'utf8').replace(/<\/script/gi,'<\\/script')+'\n</script>').join('\n');
writeFileSync('index.html',readFileSync('template.html','utf8').replace('<!-- scripts -->',()=>inline));
