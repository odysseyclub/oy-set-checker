const fs=require("fs"),assert=require("assert");
const src=fs.readFileSync(__dirname+"/index.html","utf8").split("/*CALC*/")[1].split("/*END*/")[0];
const {calc,parseText,readLine,cleanName,mkItem,cartSum,cartText,oneLine,coupon,t1}=new Function(src+";return {calc,parseText,readLine,cleanName,mkItem,cartSum,cartText,oneLine,coupon,t1}")();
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
P("세럼 50ml 더블 (+10ml 증정)",50,[10],"ml"); // 더블과 증정이 같이 있으면 더하지 않음
P("세럼 50ml 3개입 기획",50,[],"ml");
assert.ok(parseText("세럼 50ml 더블 (+10ml 증정)").notes.some(x=>x.includes("더하지")));n++;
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
console.log("ok",n,"asserts");
