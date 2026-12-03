// data/sale-top20.json(없으면 data/sample.json)을 index.html의 /*DATA-START*/ ~ /*DATA-END*/ 사이에 인라인한다.
const fs=require("fs"),path=require("path");
const A="/*DATA-START*/",B="/*DATA-END*/";
function inject(html,json){
  const a=html.indexOf(A),b=html.indexOf(B);
  if(a<0||b<a)throw new Error("DATA 마커를 찾지 못했어요");
  const data=JSON.stringify(JSON.parse(json)).replace(/</g,"\\u003c"); // </script 방지
  return html.slice(0,a+A.length)+"\nconst DATA="+data+";\n"+html.slice(b);
}
module.exports={inject};
if(require.main===module){
  const d=path.join(__dirname,"data"),f=["sale-top20.json","sample.json"].map(x=>path.join(d,x)).find(fs.existsSync);
  if(!f)throw new Error("data/sale-top20.json도 sample.json도 없어요");
  const h=path.join(__dirname,"index.html");
  fs.writeFileSync(h,inject(fs.readFileSync(h,"utf8"),fs.readFileSync(f,"utf8")));
  console.log("built from",path.basename(f));
}
