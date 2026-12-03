const fs=require("fs"),assert=require("assert");
const src=fs.readFileSync(__dirname+"/index.html","utf8").split("/*CALC*/")[1].split("/*END*/")[0];
const html=fs.readFileSync(__dirname+"/index.html","utf8");
const {calc,parseText,readLine,cleanName,mkItem,cartSum,cartText,oneLine,coupon,t1,prodCalc,sortProds,filterCounts,filterList,fmtAt,FILTERS}=new Function(src+";return {calc,parseText,readLine,cleanName,mkItem,cartSum,cartText,oneLine,coupon,t1,prodCalc,sortProds,filterCounts,filterList,fmtAt,FILTERS}")();
let n=0;const ok=(a,b,m)=>{assert.deepStrictEqual(a,b,m);n++};

// 판정
let r=calc({price:34220,main:50,gifts:[30],uprice:25000,uvol:50});
ok(r.per,427.75);ok(r.uper,500);ok(t1(r.pct),"14.4");ok(r.verdict,"조금 이득");ok(Math.round(r.mainPrice),21388);
ok(calc({price:20000,main:100,gifts:[],uprice:40000,uvol:100}).verdict,"기획이 확실히 이득");
ok(calc({price:30000,main:50,gifts:[],uprice:25000,uvol:50}).verdict,"단품이 더 쌈");
ok(calc({price:85,main:1,uprice:100,uvol:1}).verdict,"기획이 확실히 이득","정확히 15%");
ok(calc({price:95,main:1,uprice:100,uvol:1}).verdict,"조금 이득","정확히 5%");
ok(calc({price:105,main:1,uprice:100,uvol:1}).verdict,"단품이 더 쌈","정확히 -5%");
ok(calc({price:104,main:1,uprice:100,uvol:1}).verdict,"단품이랑 비슷");
ok(t1(-4.96),"4.9","0 방향 내림");
ok(calc({price:34220,main:50,gifts:[],cthr:50000,cdis:5000,cart:10000}).coupon,{on:false,total:44220,gap:5780,save:5000,extra:780});
ok(calc({price:0,main:5}).per,undefined);

// 파서 (이름, main, bonus, unit, other)
const P=(t,main,bonus,unit,other=[])=>{const p=parseText(t);ok([p.main,p.bonus,p.unit,p.other],[main,bonus,unit,other],t)};
P("토리든 다이브인 세럼 50ml 어워즈 한정기획 (+30ml 증정)",50,[30],"ml");
P("달바 퍼플 톤업 선크림 50+50ml",50,[50],"ml");
P("메디힐 에센셜 마스크팩 10+2매 기획",10,[2],"매");
P("아누아 PDRN 캡슐100 세럼 30ml 더블",30,[30],"ml");
P("라운드랩 독도 토너 500ml+100ml 리필 기획",500,[100],"ml");
P("클렌징폼 150ml 1+1",150,[150],"ml");
P("본품 50ml + 미니 15ml",50,[15],"ml");
P("세럼 (50ml+리필50ml)",50,[50],"ml");
P("쿠션 15g+리필 15g",15,[15],"g");
P("토너 200ml x 2",200,[200],"ml");
P("토너 200mlx2",200,[200],"ml");
P("토너 300ml",300,[],"ml");
P("세럼 50ml +파우치 증정",50,[],"ml",["파우치"]);
P("세럼 50ml +미니 크림 10ml 증정",50,[],"ml",["미니 크림 10ml"]);
P("SPF50+ PA++++ 선크림 50ml",50,[],"ml");
P("세럼 50ml (+10매 증정)",50,[],"ml",["10매"]); // 단위가 다르면 같은 제품 아님
P("토너 1,000ml",1000,[],"ml");
P("세럼 30mL 트리플",30,[30,30],"ml");
P("마스크팩 10매 (+2매)",10,[2],"매");
P("세럼 50ml + 30ml 리필 + 파우치",50,[30],"ml",["파우치"]);
P("세럼 50ml 더블 (+10ml 증정)",50,[10,50],"ml"); // 더블과 다른 크기 증정이 같이 있으면 둘 다 더함(애매 표시). 본품과 같은 크기 증정이면 더블의 뜻으로 보고 한 번만
P("세럼 50ml 3개입 기획",50,[],"ml");
assert.ok(parseText("세럼 50ml 더블 (+10ml 증정)").amb.some(x=>x.includes("둘 다")));n++;
assert.ok(parseText("세럼 기획").notes.some(x=>x.includes("용량")));n++;
assert.ok(parseText("세럼 50ml 20ml").notes.some(x=>x.includes("20ml")));n++;

// 링크
let p=parseText("[올리브영] 세럼 50ml\nhttps://www.oliveyoung.co.kr/store/goods/getGoodsDetail.do?goodsNo=A000001005333&trackingCd=Cat");
ok([p.goodsNo,p.url.startsWith("https://www.oliveyoung.co.kr/"),p.name],["A000001005333",true,"세럼 50ml"]);
p=parseText("세럼 50ml 34,220원 https://oy.run/AbCd12.");
ok(p.url,"https://oy.run/AbCd12");ok(p.goodsNo,"");
ok(parseText("세럼 50ml https://evil.example/?goodsNo=A1").url,"");
ok(parseText("세럼 50ml https://oliveyoung.co.kr.evil.example/x").url,"");

// 가격
p=parseText("세럼 50ml 정가 52,000원 → 34,220원");ok([p.sale,p.list],[34220,52000]);
p=parseText("세럼 50ml 34,220원");ok([p.sale,p.list],[34220,0]);
p=parseText("세럼 50ml ₩34,220");ok([p.sale,p.list],[34220,0]);
p=parseText("세럼 50ml 34220원 34,220원");ok([p.sale,p.list],[34220,0]);
p=parseText("세럼 50ml 34,220원 (34% 할인) 52,000원");ok([p.sale,p.list,p.name],[34220,52000,"세럼 50ml"]);

// 읽은 결과 한 줄
ok(readLine(parseText("토리든 다이브인 세럼 50ml 어워즈 한정기획 (+30ml 증정) 34,220원")),"이렇게 읽었어요: 본품 50ml + 같은 제품 30ml · 세일가 34,220원 · 고쳐도 됩니다");
ok(readLine(parseText("세럼 50ml +파우치 증정 9,900원")),"이렇게 읽었어요: 본품 50ml · 다른 증정 파우치 · 세일가 9,900원 · 고쳐도 됩니다");

// 검색용 이름
ok(cleanName("토리든 다이브인 세럼 50ml 어워즈 한정기획 (+30ml 증정)"),"토리든 다이브인 세럼");
ok(cleanName("달바 퍼플 톤업 선크림 50+50ml"),"달바 퍼플 톤업 선크림");
ok(cleanName("메디힐 에센셜 마스크팩 10+2매 기획"),"메디힐 에센셜 마스크팩");
ok(cleanName("아누아 PDRN 캡슐100 세럼 30ml 더블"),"아누아 PDRN 캡슐100 세럼");
ok(cleanName("라운드랩 독도 토너 500ml+100ml 리필 기획 세트"),"라운드랩 독도 토너");
ok(cleanName("클렌징폼 150ml 1+1"),"클렌징폼");
ok(cleanName("토너 200mlx2 [단독]"),"토너");
ok(cleanName("SPF50+ PA++++ 선크림 50ml"),"SPF50+ PA++++ 선크림");

// 장바구니
const mk=(name,price,main,gifts,uprice,uvol,u="ml")=>{const i={price,main,gifts,uprice,uvol},r=calc(i);return mkItem(name,u,i,r)};
const A=mk("가 세럼 50ml (+30ml 증정)",34220,50,[30],25000,50);   // 14.4
const B=mk("나 마스크 10+2매",9900,10,[2],10000,10,"매");        // 17.5
const C=mk("다 선크림",30500,50,[],30000,50);                     // -1.6
let c=cartSum([A,B,C]);
ok(c.sorted.map(x=>x.name),["나 마스크","가 세럼","다 선크림"]);
ok(c.total,74620);ok(c.single,500*80+1000*12+600*50);ok(c.diff,c.single-c.total);ok(c.single,82000);ok(c.diff,7380);
const D=mk("라 토너",5000,100,[],0,0);
c=cartSum([A,D]);ok([c.single,c.diff,c.missing,c.sorted[1].name],[null,null,1,"라 토너"]);
ok(oneLine(A),"가 세럼 기획 · 1ml당 427.75원 · 단품보다 14.4% 쌈(조금 이득) · 기획 세트 판독기");
ok(oneLine(C).includes("단품이랑 비슷(1.6% 비쌈)"),true);
ok(oneLine(mk("마",30000,50,[],25000,50)).includes("단품이 더 쌈(기획이 20.0% 비쌈)"),true);
ok(cartText([A,B,C],100000,10000).split("\n")[0],"장바구니 3개 · 합계 74,620원 · 단품으로 샀다면 82,000원(7,380원 덜 씀) · 쿠폰까지 25,380원 남음(더 쓰는 돈 15,380원) · 기획 세트 판독기");
ok(coupon(74620,100000,10000).extra,15380);

// ---- 목록 상품 ----
const it=(name,comp,sale,single)=>({goodsNo:name,name,composition_raw:comp,sale_price:sale,single});
const S=(price,volume,unit="ml")=>({price,volume,unit});
let a=prodCalc(it("가 세럼 50ml (+30ml 증정)","(+30ml 증정)",34220,S(25000,50)));
ok([a.src,a.main,a.gifts,a.vkey,t1(a.pct)],["상품명",50,[30],"조금 이득","14.4"],"구성 문구가 증정뿐이면 상품명");
a=prodCalc(it("나 토너","200ml x 2",30000,S(20000,200)));ok([a.src,a.gifts,a.vkey],["구성 문구",[200],"확실히 이득"]);
ok(prodCalc(it("다 크림 50ml","",20000,null)).vkey,"단품 가격 넣기 전");
ok(prodCalc(it("라 앰플 세트","앰플 세트",28000,null)).state,"판독 불가");
ok(prodCalc(it("마 크림 50ml","50ml",20000,S(100,1,"g"))).vkey,"단품 가격 넣기 전","단위 다르면 비교 안 함");
a=prodCalc(it("바 세럼 50ml","50ml",30000,S(25000,50)),{gift:50});ok([a.fixed,a.vkey],[true,"확실히 이득"],"고친 값 반영");
ok(prodCalc(it("사 앰플 세트","",28000,null),{main:30}).state,"ok","판독 불가는 용량을 고치면 풀림");
ok(prodCalc(it("아 크림 50ml","50ml",20000,null),{price:-5,main:0}).price,20000,"잘못된 고친 값은 무시");
const L=[it("a 50ml (+30ml 증정)","",34220,S(25000,50)),it("b 10+2매","",9900,S(10000,10,"매")),it("c 50ml","50ml",30500,S(30000,50)),it("d 200ml","200ml",30000,S(25000,200)),it("e 50ml","50ml",20000,null),it("f 세트","세트",28000,null)].map(x=>prodCalc(x));
const sorted=sortProds(L);
ok(sorted.map(x=>x.name[0]),["b","a","c","d","e","f"],"이득 큰 순, 단품 없음, 판독 불가 맨 끝");
ok(sortProds([L[4],L[0]]).map(x=>x.name[0]),["a","e"]);
ok(filterCounts(L),{"전체":6,"판독 불가":1,"확실히 이득":1,"조금 이득":1,"단품이랑 비슷":1,"단품이 더 쌈":1,"단품 가격 넣기 전":1});
ok(filterList(sorted,"전체","").length,6);ok(filterList(sorted,"조금 이득","").map(x=>x.name[0]),["a"]);
ok(filterList(sorted,"전체"," D ").map(x=>x.name[0]),["d"],"검색은 대소문자·공백 무시");ok(filterList(sorted,"단품 가격 넣기 전","c").length,0);
ok(FILTERS[0],"전체");ok(fmtAt("2026-12-03T16:00+09:00"),"12/3 16:00");ok(fmtAt(""),"");

// ---- build.js ----
const {inject}=require("./build.js");
const tpl="x\n/*DATA-START*/\nconst DATA={};\n/*DATA-END*/\ny";
let o=inject(tpl,'{"checked_at":"t","items":[{"name":"</script>"}]}');
ok(o.startsWith("x\n/*DATA-START*/\nconst DATA={")&&o.endsWith(";\n/*DATA-END*/\ny"),true);ok(o.includes("</script"),false,"</script 이스케이프");
ok(inject(o,'{"items":[]}').match(/DATA-START/g).length,1,"다시 돌려도 마커 하나");
assert.throws(()=>inject("no markers","{}"));n++;
// 현재 index.html에 박힌 DATA가 JSON 파일(sale-top20 우선, 없으면 sample)과 같아야 함
const dp=[__dirname+"/data/sale-top20.json",__dirname+"/data/sample.json"].find(fs.existsSync);
const DATA=new Function(html.split("/*DATA-START*/")[1].split("/*DATA-END*/")[0]+";return DATA")();
ok(DATA,JSON.parse(fs.readFileSync(dp,"utf8")),"index.html 데이터가 최신이 아니면 node build.js");

// ---- 데이터 전수: NaN 금지, 판독 불가는 명시 ----
for(const x of DATA.items){
  const p=prodCalc(x);
  if(p.state==="ok")assert.ok(Number.isFinite(p.per)&&p.per>0&&(p.uper==null||Number.isFinite(p.uper))&&(p.pct==null||Number.isFinite(p.pct)),x.name);
  else{ok([p.state,p.vkey,p.per],["판독 불가","판독 불가",undefined],x.name)}
  n++;
}
ok(DATA.items.length>0,true);

// ---- 파서 추가 규칙 ----
P("세럼 50ml (+50ml*2+15ml*2+마스크팩2매)",50,[50,50,15,15],"ml",["마스크팩2매"]);
P("크림 55g (+4.5g*2ea+앰플 마스크 1ea)",55,[4.5,4.5],"g",["앰플 마스크 1ea"]);
P("세럼 50ml (+리필50ml*2+세럼20ml*2+인텐시브크림20ml)",50,[50,50,20,20],"ml",["인텐시브크림20ml"]);
P("클렌징폼 160ml (+폼 20ml+밀크밤 3ml*3)",160,[20],"ml",["밀크밤 3ml*3"]);
P("하이드로 수딩크림 80ml (+수딩크림 10ml+클렌징폼 30g)",80,[10],"ml",["클렌징폼 30g"]);
P("수분크림 60ml더블기획(+10ml+세럼10ml)",60,[10,60],"ml",["세럼10ml"]);
P("앰플 75ml 더블 (+리필+크림+PDRN원데이)",75,[75],"ml",["크림","PDRN원데이"]);
P("밤 B5+ 100ml (+파우치)",100,[],"ml",["파우치"]);
P("세럼 50ml 리필 어워즈 기획",50,[50],"ml");
P("선크림 듀오 기획 (50ml+50ml)",50,[50],"ml");
assert.ok(parseText("세럼 50ml 리필 기획").amb.length===1&&parseText("크림 100ml (+크림 15ml)").nameSame[0]==="크림 15ml");n++;
// 실제 20개 이름 ↔ 정답(top20-truth.json): 본품·단위·같은 제품 증정 합계
{const real=JSON.parse(fs.readFileSync(__dirname+"/data/sale-top20.json","utf8")).items,truth=JSON.parse(fs.readFileSync(__dirname+"/data/top20-truth.json","utf8")).items;
 const sum=a=>Math.round(a.reduce((x,y)=>x+y,0)*100)/100;
 real.forEach((x,i)=>{const p=parseText(x.name),w=truth[i];ok([p.main,p.unit,sum(p.bonus)],[w.main,w.unit,sum(w.same)],"truth #"+(i+1)+" "+x.name)});}
// 단품 가격을 카드에서 넣으면 바로 판정
a=prodCalc(it("가 세럼 50ml (+30ml 증정)","",34220,null),{uprice:25000,uvol:50});ok([a.vkey,a.fixed],["조금 이득",false],"단품 입력은 고친 값이 아님");
console.log("ok",n,"asserts");
