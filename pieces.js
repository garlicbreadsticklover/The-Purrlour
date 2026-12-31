// Furniture and cat trees from the shop. Furniture can be dragged to any place in any room, and each room remembers its own.
// Decor owns the save (st.put = { room: { id: [x, y] } } as parts of the room's size). catroom.js draws props() between the cats, roam.js lets
// cats walk around things (floor()), nap in them (NAP) and scratch the post. Load this before decor.js.
const Pieces = (() => {
  // wall: hangs on the wall behind the cats, otherwise it stands on the floor. hw: half its width on the floor. off: how it gets a place by itself
  const LIST = [
    { id: 'monstera', name: 'Monstera', cost: 80, w: 60, h: 72, hw: 11 },
    { id: 'fire', name: 'Fireplace', cost: 200, w: 58, h: 58, hw: 27 }, { id: 'kotatsu', name: 'Warm table', cost: 160, w: 62, h: 34, hw: 27 },
    { id: 'tank', name: 'Fish tank', cost: 150, w: 46, h: 54, hw: 21 }, { id: 'berry', name: 'Strawberry bed', cost: 120, w: 44, h: 42, hw: 19 },
    { id: 'record', name: 'Record player', cost: 110, w: 46, h: 46, hw: 19 }, { id: 'hammock', name: 'Hammock', cost: 100, w: 50, h: 36, wall: 1 },
    { id: 'tent', name: 'Cat tent', cost: 90, w: 46, h: 46, hw: 19 }, { id: 'moon', name: 'Moon lamp', cost: 90, w: 36, h: 58, hw: 10 },
    { id: 'tunnel', name: 'Play tunnel', cost: 80, w: 60, h: 26, hw: 26 }, { id: 'steps', name: 'Wall steps', cost: 80, w: 58, h: 46, wall: 1 },
    { id: 'pouf', name: 'Kitty pouf', cost: 60, w: 40, h: 32, hw: 17 }, { id: 'clock', name: 'Cat clock', cost: 60, w: 28, h: 45, wall: 1 },
    { id: 'scratch', name: 'Scratching post', cost: 50, w: 34, h: 46, hw: 9 }, { id: 'monst', name: 'Potted plant', cost: 50, w: 42, h: 50, hw: 11 },
    { id: 'hang', name: 'Hanging plant', cost: 40, w: 34, h: 45, wall: 1 }, { id: 'dinner', name: 'Dinner bowls', cost: 40, w: 50, h: 20, hw: 23 }
  ];
  const TREES = [['trunk', 'Hollow tree', 250], ['box', 'Cardboard castle', 120], ['shroom', 'Toadstools', 180], ['cactus', 'Desert cactus', 180], ['books', 'Tall tales', 200], ['cloud', 'Dream clouds', 250], ['sakura', 'Cherry tree', 250], ['castle', 'Cat castle', 300], ['ship', 'Pirate ship', 350]].map(([id, name, cost]) => ({ id, name, cost, shape: 1, c: ['#cfae7c', '#a88454', '#8f6c44', '#eadbb8', '#d8c49c', '#b09a74', '#7a644c', '#c2ad84'] }));
  const NAP = { tent: 1, berry: 5, pouf: 23 }; // cats sleep in these. How high above the floor
  const find = id => LIST.find(p => p.id === id);

  /* ---------- the pictures ---------- */
const hs=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)};
const kit=(q)=>{const R=(x,y,a,b,k)=>{if(a<=0||b<=0)return;q.fillStyle=k;q.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))};
 const ov=(cx,cy,a,b,f)=>{for(let y=-b;y<=b;y++)for(let x=-a;x<=a;x++){const e=Math.hypot(x/(a+.4),y/(b+.4));if(e<=1){const k=typeof f==='string'?f:f(x,y,e);if(k)R(cx+x,cy+y,1,1,k)}}};
 const ball=(cx,cy,a,b,[hi,m,lo,dk])=>ov(cx,cy,a,b,(x,y,e)=>{const l=x/a*.5+y/b*.85;return e>.93&&l>.25?dk:l>.52?lo:l<-.55&&e<.93?hi:m});
 const pix=(rows,c,x,y)=>rows.forEach((r,j)=>[...r].forEach((s,i)=>c[s]&&R(x+i,y+j,1,1,c[s])));
 // a cylinder standing up, a board to sit on
 const post=(x,a,b,n,[hi,m,lo])=>{R(x,a,n,b-a,m);R(x,a,1,b-a,hi);R(x+n-Math.max(1,n>>2),a,Math.max(1,n>>2),b-a,lo)};
 const rope=(x,a,b,n=5,c=['#cfae7c','#a88454','#8f6c44'])=>{for(let y=a;y<b;y++)R(x,y,n,1,y%3?c[0]:c[1]);R(x+n-1,a,1,b-a,c[2])};
 const board=(cx,y,n,[hi,m,lo,dk],h=5)=>{const x=cx-(n>>1);R(x+1,y-1,n-2,1,hi);R(x,y,n,h-1,m);R(x,y+h-2,n,1,lo);R(x+1,y+h-1,n-2,1,dk)};
 return{R,ov,ball,pix,post,rope,board,q}};
const T={
 // the owner's own drawing: a hollow trunk with two holes, leaves to sit on, two pale branches, and a fluffy rug in the bottom hole
 trunk:{name:'Hollow tree',cost:250,f(K,x,t1,t2,t3){const{R,ov,pix}=K,B=['#83614c','#684a39','#553a2d','#3b271d'],H='#40291f',G=['#a2cfa9','#7dae8a','#649474','#456f57'],W=['#f3e8cf','#e2d3b2','#bd9a6c','#94683f'];
  const top=t1+17,l=x-14,n=28;
  // a fat leaf: rounded, with a light top and a dark line below. b: the bit of wood that holds it, to the left or the right
  const leaf=(cx,y,a,b=0,h=6)=>{if(b){for(let j=0;j<6;j++)R(b<0?cx-1:cx-5+j,y+h-1+j,6-j,1,j>4?G[3]:G[2])}for(let j=-1;j<h;j++){const e=j<0||j===h-1?3:j===0||j===h-2?1:0;R(cx-a+e,y+j,(a-e)*2,1,j<1?G[0]:j===h-1?G[3]:j===h-2?G[2]:G[1])}R(cx-a,y+1,1,h-3,G[2]);R(cx+a-1,y+1,1,h-3,G[3])};
  const limb=(x0,y0,x1,y1,w)=>{const d=Math.abs(y1-y0);for(let i=0;i<=d;i++){const X=Math.round(x0+(x1-x0)*i/d),Y=y0+Math.sign(y1-y0)*i;R(X,Y,w,1,i<9&&i%3===2?W[2]:W[1]);R(X,Y,1,1,i<9&&i%3===2?W[2]:W[0]);R(X+w-1,Y,1,1,W[2]);R(X-1,Y,1,1,W[3]);R(X+w,Y,1,1,W[3])}};
  // the crown behind the highest place
  const puff=(c,k)=>{for(const[p,q,a,b]of[[-19,-20,9,7],[-6,-25,12,10],[9,-24,10,9],[11,-16,10,6],[-8,-14,12,5]])ov(x+p,t1+q,a+k,b+k,c)};puff(G[3],1);puff(G[1],0);
  for(const[p,q,a,b]of[[-20,-23,6,3],[-7,-31,9,4],[9,-29,7,3]])ov(x+p,t1+q,a,b,(i,j,e)=>j<0||e<.6?G[0]:null);R(x+2,t1-31,1,7,G[3]);R(x+1,t1-25,1,3,G[3]);
  pix(['.....oooooo...........oo..','....owwwwwwoo.....oooomo..','.....owmmmmmmooooommmmo...','..ooommmmmmmmmmmmmmmo.....','ommmmmmmmmmmmmmmmmmmmo....','.ooooommmmmmmmmmmmmmmmoo..','......ommmmmmmmmmooooooo..','.......oommmmmoo..........','.........ooooo............'],{o:W[3],m:W[1],w:W[0]},x-21,t1-21);
  limb(x-1,top,x-13,t1-15,5);limb(x+1,top,x+7,t1+5,5);R(x-1,top-3,7,3,W[1]);R(x-1,top-2,7,1,W[2]);
  leaf(Math.min(x-3,x),t1,17,0,7);R(x-12,t1+7,20,1,G[3]);
  // the trunk, a little crooked on the left
  for(let y=top;y<t3+2;y++){const k=[0,1,1,2,2,1,0,0,1,1,0,0][Math.floor((y-top)/4)%12],a=l+k,m=n-k;R(a,y,m,1,B[1]);R(a+1,y,3,1,B[0]);R(a+m-6,y,5,1,B[2]);R(a,y,1,1,B[3]);R(a+m-1,y,1,1,B[3])}
  R(l+2,top-1,n-4,1,B[3]);R(l+2,top,n-4,1,B[0]);
  for(let i=0,y=top+5;y<t3-4;i++,y+=7){const a=l+5+[1,12,5,15,8,2,17][i%7];R(a,y,1,4,B[2]);R(a+1,y+3,1,3,B[2])}
  // the holes
  const hole=(cx,cy,a,b)=>{ov(cx,cy,a+1,b+1,B[3]);ov(cx,cy,a,b,(i,j,e)=>i>a*.45?B[2]:H)};hole(x+5,top+10,5,7);
  { const cx=x-7,cy=t3-8;ov(cx,cy,6,9,B[3]);ov(cx,cy,5,8,(i,j)=>i<-2?B[2]:H);}
  // the foot
  ov(x,t3+3,26,4,B[3]);ov(x,t3+2,25,3,(i,j,e)=>j<0?B[0]:B[1]);R(l+1,t3,n-2,1,B[2]);
  // a flat, fluffy rug in front of the bottom hole
  pix(['.....oooooooooooooo.....','..ooohhhhhhhhhhhhhhooo..','.ohhhhffffffffffffffffo.','ohhffffffffffffffffffffo','offfffffffffffffffffffgo','oggffffffffffffffffffggo','.oggggffffffffffffggggo.','..o.oogggggggggggggoo.o.','.....o.oo.oo.oo.oo.o....'],{h:'#fffaf0',f:'#f3ead8',g:'#d9cbb0',o:'#a8977c'},x-14,t3-2);
  // the leaves on its sides
  leaf(x+19,t2-12>top+20?t2-14:top+17,8,1,5);leaf(x-19,t2+12,9,-1,5);
  leaf(x+4,t2,18,1);
 }},
 box:{name:'Cardboard castle',cost:120,f(K,x,t1,t2,t3){const{R}=K,C=['#dcb98a','#c29a68','#a9824f','#7d5c38'];const bx=(a,y,n,h)=>{R(a,y,n,h,C[1]);R(a,y,n,1,C[0]);R(a,y,1,h,C[0]);R(a+n-3,y+1,3,h-1,C[2]);R(a,y+h-1,n,1,C[3]);R(a+(n>>1)-2,y,4,h-1,'#d9c79c');R(a+(n>>1)+1,y,1,h-1,'#bfa878')};
   bx(x-27,t3,54,8);bx(x-20,t2+1,44,t3-t2-1);bx(x-17,t1+1,30,t2-t1-1);
   for(const[a,y,n]of[[x-20,t1-1,34],[x-24,t2-1,52]]){R(a,y,n,3,C[1]);R(a,y,n,1,C[0]);R(a,y+3,n,1,C[3])}
   // a door shaped like a cat's head, a round window, crayon drawings
   const dx=x-13,dy=t3-19;R(dx,dy+3,17,16,'#4c3524');R(dx,dy,3,3,'#4c3524');R(dx+14,dy,3,3,'#4c3524');R(dx+1,dy-1,1,1,'#4c3524');R(dx+15,dy-1,1,1,'#4c3524');R(dx,dy+3,1,16,C[3]);
   K.ov(x-9,t1+20,6,6,(a,b,e)=>e>.85?C[3]:'#4c3524');
   K.pix(['.r.r.','rrrrr','rrrrr','.rrr.','..r..'],{r:'#c4605a'},x+3,t1+13);K.pix(['..y..','y.y.y','.yyy.','yyyyy','.yyy.','y.y.y','..y..'],{y:'#e2a844'},x+13,t2+9);
   K.pix(['b....b','bb..bb','bbbbbb','bkbbkb','bbbbbb','.bbbb.'],{b:'#6f8fa6',k:C[1]},x+12,t3-13);
   R(x+17,t1-22,1,23,'#8a6a44');K.pix(['rrrr....','rrrrrr..','rrrrrrrr','rrrrrr..','rrrr....'],{r:'#c4605a'},x+18,t1-22)}},
 shroom:{name:'Toadstools',cost:180,f(K,x,t1,t2,t3){const{R,ov}=K,S=['#f2e4c4','#e2cfa6','#c2a87c','#94795a'];const cap=(cx,y,a,h,C)=>{for(let j=0;j<h;j++){const k=Math.sqrt(1-Math.pow(1-(j+1)/h,2)),n=Math.round(a*(.72+.28*k));R(cx-n,y+j,n*2,1,j<1?C[0]:j>h-3?C[2]:C[1])}R(cx-a+1,y+h,a*2-2,1,S[3]);R(cx-a+4,y+h+1,a*2-8,1,S[2]);for(const[p,j,n]of[[-.66,4,4],[-.16,3,5],[.36,5,5],[.74,3,3]])R(cx+a*p,y+j,n,Math.min(3,h-j-2),'#f0e2c6')};
   const stem=(cx,a,b,n)=>{for(let y=a;y<b;y++){const k=n+Math.round(Math.max(0,(y-b+8)/3));R(cx-k,y,k*2,1,S[1]);R(cx-k,y,1,1,S[0]);R(cx+k-3,y,3,1,S[2])}};
   stem(x-6,t1+9,t3,5);stem(x+11,t2+9,t3,5);cap(x-3,t1-1,20,11,['#e88a76','#c4574c','#9c3f3e']);cap(x+5,t2-1,20,11,['#eab068','#cc8440','#a06230']);
   for(let y=t1+17;y<t1+20;y++)R(x-12,y,12,1,y%2?'#efe0be':S[2]);
   ov(x-1,t3+4,27,5,(a,b,e)=>b>2?'#3f5a3a':e>.9?'#8fae68':hs(a,b)>.8?'#8fae68':'#6d8f54');R(x-22,t3-1,42,2,'#84a562');for(let i=0;i<13;i++){const a=x-24+i*4;R(a,t3-1-i%3,1,3,i%2?'#9cbc72':'#5d8048')}
   K.pix(['.ppp.','ppwpp','ppppp','..s..','..s..'],{p:'#a884b4',w:'#ecdcc8',s:S[1]},x+19,t3-5);K.pix(['.rr.','rwrr','.ss.','.ss.'],{r:'#c4574c',w:'#f0e2c6',s:S[1]},x-24,t3-4)}},
 cactus:{name:'Desert cactus',cost:180,f(K,x,t1,t2,t3){const{R}=K,G=['#a9c47c','#7ba05e','#5c8150','#3f5f42'],P=['#e6a47c','#c87850','#a25c40','#74402f'];const arm=(a,y,b,n)=>{R(a+1,y,n-2,1,G[0]);R(a,y+1,n,b-y-1,G[1]);R(a+n-2,y+1,2,b-y-1,G[2]);for(let k=2;k<n-2;k+=4){R(a+k,y+2,1,b-y-2,G[2]);for(let j=y+3+k%3;j<b-1;j+=5)R(a+k-1,j,1,1,'#f0e6bc')}};
   arm(x-10,t1+3,t3,15);arm(x-26,t1+24,t2+10,9);R(x-18,t2+6,9,5,G[1]);R(x-18,t2+10,9,1,G[3]);R(x-25,t2+10,14,1,G[3]);arm(x+12,t2+3,t3-10,10);R(x+4,t3-15,10,6,G[1]);R(x+4,t3-10,14,1,G[3]);
   const flower=(a,y,c)=>K.pix(['.p.p.p.','ppppppp','.ppypp.','..yyy..'],{p:c,y:'#f0c860'},a,y);
   K.board(x-3,t1,34,['#f6dce0','#e2a0ac','#bf7488','#865064']);K.board(x+6,t2,34,['#f6dce0','#e2a0ac','#bf7488','#865064']);for(let k=-19;k<14;k+=6){R(x+k,t1+4,5,3,'#eab4bc');R(x+k+1,t1+7,3,1,'#bf7488')}for(let k=-10;k<22;k+=6){R(x+k,t2+4,5,3,'#eab4bc');R(x+k+1,t2+7,3,1,'#bf7488')}
   flower(x-25,t1+20,'#e88a9c');
   R(x-26,t3-1,52,2,'#ecd2a0');for(let k=0;k<20;k++)R(x-25+hs(k,3)*49,t3-1+k%2,1,1,'#cba66c');R(x-28,t3+1,56,3,P[0]);R(x-28,t3+3,56,1,P[2]);R(x-25,t3+4,50,5,P[1]);R(x+16,t3+4,9,5,P[2]);R(x-25,t3+8,50,1,P[3]);for(let k=-22;k<14;k+=6){R(x+k,t3+6,3,1,'#f0dcb0');R(x+k+3,t3+5,3,1,'#f0dcb0')}}},
 books:{name:'Tall tales',cost:200,f(K,x,t1,t2,t3){const{R}=K;const bk=(a,y,n,h,[hi,m,lo],flip)=>{R(a,y,n,h,m);R(a,y,n,1,hi);R(a,y+h-1,n,1,lo);const p=flip?a:a+n-4;R(flip?a:a+n-3,y+1,3,h-2,'#ead9b4');for(let j=y+2;j<y+h-1;j+=2)R(flip?a:a+n-3,j,3,1,'#c8b088');const s=flip?a+n-8:a+5;R(s,y,2,h,'#e6c070');R(flip?s-4:s+4,y,1,h,'#e6c070');if(h>6)R(a+(n>>1)-5,y+(h>>1),10,1,'#e6c070')};
   const C={r:['#d88a7c','#b4544e','#85383c'],b:['#8fb0c4','#56809c','#3a5c78'],g:['#a4bc84','#6d8f5e','#4c6c48'],y:['#ecc67c','#c8954a','#966a34'],p:['#b49cc8','#80649c','#5c4676'],t:['#8cc0b4','#4f8a82','#366862']};
   const pile=(cx,a,b,L)=>{let y=a,i=0;while(y<b){const[c,n,h,o]=L[i++%L.length],H=Math.min(h,b-y);if(H<3){R(cx-n/2,y,n,H,C[c][1]);break}bk(Math.round(cx+o-n/2),y,n,H,C[c],i%2);y+=H}};
   pile(x+4,t2-1,t3,[['b',44,8,0],['y',36,6,-2],['p',40,8,1],['g',34,6,-1],['r',42,9,0]]);pile(x-4,t1-1,t2-1,[['r',38,8,1],['t',30,6,-1],['y',32,8,1],['p',28,6,-2],['g',32,8,1],['b',30,7,0]]);
   bk(x-27,t3-1,54,9,C.t,0);
   for(const a of[x+22,x+30])R(a,t1+12,2,t3-t1-12,a>x+25?'#7c5236':'#a8764c');for(let y=t1+17;y<t3-3;y+=7)R(x+22,y,9,2,'#b98a58');
   R(x+13,t1+7,3,12,'#c4605a');R(x+13,t1+19,1,2,'#c4605a');R(x+15,t1+19,1,2,'#c4605a')}},
 cloud:{name:'Dream clouds',cost:250,f(K,x,t1,t2,t3){const{R,ov}=K,W=['#e6e4ee','#cbcbe0','#a4a6c8','#7c7ea8'];const cl=(cx,y,n)=>{for(const[dx,dy,a,b]of[[-n*.62,4,n*.38,4],[n*.62,4,n*.38,4],[-n*.25,5,n*.42,6],[n*.28,5,n*.42,6]])ov(Math.round(cx+dx),y+dy,Math.round(a),b,W[2]);for(const[dx,dy,a,b]of[[-n*.62,3,n*.36,3],[n*.62,3,n*.36,3],[-n*.25,3,n*.42,5],[n*.28,3,n*.42,5]])ov(Math.round(cx+dx),y+dy,Math.round(a),b,W[1]);R(cx-n+3,y-1,n*2-6,3,W[0])};
   // a moon to lean on, with the clouds before it
   const my=t1+34;ov(x,my,25,46,(a,b,e)=>Math.hypot((a-12)/24,(b)/41)<1?null:a<14?(e>.93?'#c89a50':a<-20?'#f2dca0':'#e6c478'):null);
   const star=(a,y,l)=>{R(a,y-l,1,l,'#a89c80');K.pix(['..y..','.yyy.','yyyyy','.yyy.','.y.y.'],{y:'#f0d080'},a-2,y)};
   cl(x-3,t1,20);cl(x+5,t2,20);ov(x-1,t3+5,27,4,W[3]);cl(x-1,t3,27);
   star(x+16,t1+16,6);star(x+9,t1+22,12);star(x+22,t2+15,5);star(x-9,t2+17,7);R(x-23,t1-10,1,1,'#f4e4b0');R(x+20,t1-16,1,1,'#f4e4b0');K.pix(['.y.','yyy','.y.'],{y:'#f4e4b0'},x+23,t1-5)}},
 sakura:{name:'Cherry tree',cost:250,f(K,x,t1,t2,t3){const{R,ov}=K,B=['#a47c64','#7f5a4a','#634439','#46302c'],P=['#f6dcdc','#eab6c0','#d48ea0','#a8647c'];
   for(let y=t1-24;y<t3+2;y++){const k=(y-t1)/(t3-t1),c=x+Math.round(Math.sin(k*3.4)*5),n=6+Math.round(k*3+Math.max(0,(y-t3+9)/2));R(c-n,y,n*2,1,B[1]);R(c-n,y,2,1,B[0]);R(c+n-4,y,4,1,B[2]);if(hs(y,2)>.6)R(c-n+3+hs(y,5)*n,y,3,1,B[2])}
   for(let i=0;i<14;i++){R(x-6-i,t1-4-i*.8,3,3,B[1]);R(x+4+i,t1-6-i*.9,3,3,B[2])}
   const puff=(cx,y,a,b)=>ov(cx,y,a,b,(i,j,e)=>{const v=hs((cx+i)>>1,(y+j)>>1);return e>.8&&v>.6?null:j>b*.45?P[v>.5?2:3]:j<-b*.3?P[v>.35?0:1]:P[v>.8?0:v>.25?1:2]});
   puff(x+17,t1-19,12,8);puff(x-18,t1-18,13,8);puff(x,t1-27,16,9);
   K.board(x-3,t1,36,['#d8b48c','#b08864','#8c674c','#5c4234']);K.board(x+6,t2,36,['#d8b48c','#b08864','#8c674c','#5c4234']);puff(x-20,t1+6,6,4);puff(x+22,t2+6,6,4);puff(x-12,t2+4,5,3);
   ov(x-1,t3+4,27,5,(a,b,e)=>b>2?'#3f5a3a':'#6d8f54');R(x-22,t3-1,42,2,'#84a562');for(let i=0;i<22;i++)R(x-24+hs(i,1)*46,t3-1+hs(i,4)*6,2,1,P[i%3]);for(const[a,y]of[[-24,t2-8],[13,t1+20],[24,t3-14],[-19,t3-18]])R(x+a,y,2,1,P[1])}},
 castle:{name:'Cat castle',cost:300,f(K,x,t1,t2,t3){const{R}=K,S=['#c4bcc4','#a098a8','#7f788c','#575168'];const wallp=(a,y,n,h)=>{R(a,y,n,h,S[1]);for(let j=0;j<h;j+=5){R(a,y+j,n,1,S[2]);for(let i=(j/5%2)*4+2;i<n;i+=9)R(a+i,y+j,1,5,S[2])}R(a,y,1,h,S[0]);R(a+n-3,y,3,h,S[2])};const top=(a,y,n)=>{R(a,y,n,4,S[1]);R(a,y,n,1,S[0]);R(a,y+3,n,1,S[3]);for(let i=0;i<n-2;i+=6){R(a+i,y+4,3,2,S[2])}};
   wallp(x-15,t1+2,24,t3-t1);wallp(x-4,t2+2,26,t3-t2);top(x-20,t1-1,34);top(x-12,t2-1,38);
   // a pointed roof beside the high seat
   wallp(x+15,t1-6,11,t2-t1+5);for(let i=0;i<16;i++){const n=Math.round(i*.52);R(x+20-n,t1-22+i,n*2+1,1,'#5f7fa0');R(x+20-n,t1-22+i,1,1,'#9ab8d0');R(x+20+n-1,t1-22+i,2,1,'#435f80')}R(x+12,t1-6,17,1,'#33485f');R(x+20,t1-29,1,8,'#c8a468');K.pix(['rrrr.','rrrrr','rrrr.'],{r:'#c4605a'},x+21,t1-29);
   const win=(a,y)=>{R(a,y+1,5,8,'#3a3048');R(a+1,y,3,1,'#3a3048');R(a+1,y+3,3,6,'#f0c070');R(a+2,y+3,1,6,'#3a3048')};win(x-9,t1+14);win(x+18,t1+4);win(x+13,t2+10);
   R(x-10,t3-17,15,17,'#3a3048');R(x-8,t3-19,11,2,'#3a3048');R(x-9,t3-18,2,2,S[2]);R(x-11,t3-15,1,15,S[0]);
   R(x+1,t2+7,1,1,S[0]);R(x-13,t1+28,8,12,'#c4605a');R(x-13,t1+40,3,2,'#c4605a');R(x-8,t1+40,3,2,'#c4605a');K.pix(['y..y','yyyy','yyyy'],{y:'#ecc870'},x-11,t1+31);
   R(x-28,t3-1,56,1,S[0]);R(x-28,t3,56,8,S[1]);for(let i=-25;i<26;i+=8)R(x+i,t3+1,1,6,S[2]);R(x-28,t3+7,56,1,S[3]);R(x-10,t3-1,15,9,'#a8505a');R(x-10,t3-1,1,9,'#e0b468');R(x+4,t3-1,1,9,'#e0b468')}},
 ship:{name:'Pirate ship',cost:350,f(K,x,t1,t2,t3){const{R,ov}=K,W=['#c89868','#9c6c46','#7c5236','#523626'];
   K.post(x-3,t1-26,t3-14,4,W);R(x+13,t1-27,1,27,W[0]);K.pix(['kkkkkkkk','kwkkkwkk','kwwwwwkk','kwkwkwkk','kwwwwwkk','kkwwwkkk'],{k:'#3d3648',w:'#e8dcc4'},x+14,t1-27);
   // crow's nest
   R(x-19,t1-1,33,2,W[0]);R(x-19,t1+1,33,7,W[1]);for(let i=-15;i<14;i+=5)R(x+i,t1+1,1,7,W[2]);R(x-19,t1+3,33,1,'#d8b060');R(x-18,t1+8,31,2,W[2]);R(x-14,t1+10,23,1,W[3]);
   // a sail with a paw on it
   for(let y=t1+13;y<t2-5;y++){const n=Math.round(20+3*Math.sin((y-t1-13)/(t2-t1-18)*Math.PI));R(x-1-n,y,n*2,1,(y-t1)%8<4?'#ecdcbc':'#c8645c');R(x-1+n-3,y,3,1,(y-t1)%8<4?'#ccb890':'#9c4648')}R(x-24,t1+11,46,2,W[1]);R(x-24,t1+11,46,1,W[0]);
   for(let i=0;i<7;i++)for(const s of[-1,1])R(x-1+s*(23+i*.6),t1+13+i*6,1,6,'#b89c74');
   // deck and hull
   R(x-13,t2-1,37,2,W[0]);R(x-13,t2+1,37,3,W[1]);R(x-13,t2+4,37,1,W[3]);for(let i=-10;i<24;i+=8)R(x+i,t2+5,2,t3-t2-16,W[2]);
   R(x-26,t3-13,52,2,'#d8b060');for(let y=t3-11;y<t3+8;y++){const k=(y-t3+11)/19,n=Math.round(27-9*k*k);R(x-n,y,n*2,1,(y-t3+20)%5===0?W[2]:W[1]);R(x-n,y,2,1,W[0]);R(x+n-5,y,5,1,W[2])}
   }}
};
const D={
 tent:{name:'Cat tent',cost:90,w:46,h:46,f({R,ov,pix},x,y){ov(x,y-1,21,3,'#0002');for(let i=0;i<36;i++){const n=Math.round(2+i*.5);for(let a=-n;a<=n;a++){const s=((a*36/(i+6)+40)>>2)%2;R(x+a,y-37+i,1,1,a>n*.62?(s?'#c0a684':'#a8606a'):s?'#ecdcbc':'#d08a88')}}for(let i=0;i<22;i++){const n=Math.round(i*.42);R(x-n-2,y-23+i,n*2+1,1,'#4e3238');R(x-n-3,y-23+i,2,1,'#f2e6cc')}for(const s of[-1,1])for(let i=0;i<7;i++)R(x+s*i*.5,y-44+i,1,1,'#8a5f3c');ov(x-2,y-2,9,2,'#e0b468');pix(['.r.r.','rrrrr','.rrr.','..r..'],{r:'#7c3a48'},x-2,y-30)}},
 berry:{name:'Strawberry house',cost:120,w:46,h:42,f({R,ov,pix},x,y){ov(x,y-1,21,3,'#0002');ov(x,y-17,20,17,(a,b,e)=>e>.94&&a+b>4?'#8c3a40':a/20+b/17>.75?'#ac474c':a/20+b/17<-.85?'#e08478':'#cc5c58');for(const[a,b]of[[-14,-22],[-6,-26],[4,-25],[13,-21],[-16,-13],[15,-12],[9,-29]])R(x+a,y+b,1,2,'#f4d890');ov(x,y-11,10,10,(a,b,e)=>e>.88?'#f0d8b0':'#5a2c34');ov(x,y-4,8,3,(a,b,e)=>b<0?'#f4e6cc':'#dcc09c');for(let i=-13;i<14;i+=2)R(x+i,y-34+Math.abs(i)*.3,3,4+(i&2)*1.5,i%4?'#7fa05f':'#5b8250');R(x-1,y-40,3,7,'#7fa05f');R(x+1,y-40,1,7,'#5b8250')}},
 tunnel:{name:'Play tunnel',cost:80,w:62,h:26,f({R,ov},x,y){ov(x,y,29,2,'#0002');for(let a=-24;a<=24;a++){const k=Math.floor((a+24)/6),c=['#6f9ea4','#e0b468'][k%2],d=['#4f7a84','#b88844'][k%2],n=a%6===0||(a+24)%6===5?21:20;R(x+a,y-n,1,n,c);R(x+a,y-n,1,2,k%2?'#f2d29a':'#9cc4c4');R(x+a,y-6,1,6,d)}ov(x-23,y-11,6,10,(a,b,e)=>e>.8?'#ecd9b0':'#3a3040');R(x-18,y-15,1,1,'#d8c090');R(x-17,y-15,1,5,'#c8a878');ov(x-17,y-8,2,2,'#c4605a')}},
 scratch:{name:'Scratching post',cost:50,w:34,h:46,f({R,ov,pix,rope},x,y){ov(x,y,16,2,'#0002');R(x-14,y-5,28,1,'#a4bca0');R(x-15,y-4,30,3,'#7f9c80');R(x-15,y-1,30,1,'#58745c');rope(x-4,y-34,y-5,8);R(x-6,y-36,12,3,'#7f9c80');R(x-6,y-36,12,1,'#a4bca0');ov(x,y-38,5,4,(a,b)=>a+b>4?'#b06a78':'#d08c94');R(x+5,y-35,7,1,'#8f6c44');R(x+11,y-34,1,11,'#a89070');pix(['g...gg.','gg.gkgg','ggggggg','gg.ggg.','g...g..'],{g:'#6f9eb0',k:'#2c2a3a'},x+8,y-23)}},
 dinner:{name:'Dinner corner',cost:40,w:50,h:20,f({R,ov,pix},x,y){R(x-23,y-6,46,6,'#c8806c');R(x-23,y-6,46,1,'#e0a48c');for(let i=-21;i<22;i+=6)R(x+i,y-4,3,2,'#ecd0a8');R(x-24,y-5,1,4,'#e0a48c');R(x+23,y-5,1,4,'#a86454');const bowl=(cx,c,f,g)=>{ov(cx,y-10,8,2,f);R(cx-3,y-12,2,1,g);R(cx+2,y-11,2,1,g);R(cx-9,y-9,18,2,c[0]);R(cx-8,y-7,16,4,c[1]);R(cx+4,y-7,4,4,c[2]);R(cx-7,y-3,14,1,c[2])};bowl(x-11,['#a8c4c8','#7298a4','#54788a'],'#9a6640','#c08a58');bowl(x+11,['#f0dcb4','#d8b47c','#b08c58'],'#88b0c0','#c4dce0');pix(['p.p','ppp','.p.'],{p:'#ecdcc0'},x-12,y-7);pix(['f..ff','ffffk','f..ff'],{f:'#8a5f3c',k:'#fff0d0'},x+8,y-7)}},
 tank:{name:'Fish tank',cost:150,w:50,h:54,f({R,ov,pix},x,y){ov(x,y,23,2,'#0002');R(x-21,y-20,42,2,'#c89868');R(x-20,y-18,40,16,'#8a5f44');R(x-20,y-3,40,1,'#5a3c2e');R(x-18,y-2,3,2,'#5a3c2e');R(x+15,y-2,3,2,'#5a3c2e');for(const a of[-18,1]){R(x+a,y-16,17,12,'#a0704e');R(x+a,y-16,17,1,'#bc8c62');R(x+a+(a<0?14:1),y-11,2,2,'#ecc870')}R(x-22,y-52,44,3,'#4a4058');R(x-22,y-52,44,1,'#7a6e8c');for(let j=0;j<27;j++)R(x-21,y-49+j,42,1,j<2?'#a8d4d4':j<9?'#6aacb8':j<18?'#5698aa':'#46849a');R(x-21,y-49,1,27,'#c0e0dc');R(x+20,y-49,1,27,'#326478');R(x-21,y-25,42,3,'#d8b880');for(let i=0;i<14;i++)R(x-20+hs(i,1)*39,y-25+hs(i,2)*3,2,1,'#b48c5c');for(const[a,h]of[[-16,15],[-13,10],[14,17],[11,11]])for(let j=0;j<h;j++)R(x+a+Math.sin(j*.7)*1.4,y-25-j,2,1,j%4<2?'#7fb070':'#4f8258');pix(['..a..','.aba.','aabaa','abbba'],{a:'#a088a8',b:'#54405c'},x-5,y-28);R(x-22,y-22,44,2,'#4a4058')}},
 record:{name:'Record player',cost:110,w:46,h:44,f({R,ov,pix},x,y){ov(x,y,20,2,'#0002');for(const a of[-16,13])for(let i=0;i<9;i++)R(x+a+(a<0?-i/5:i/5),y-9+i,3,1,'#6e4a36');R(x-20,y-27,40,1,'#d8a878');R(x-20,y-26,40,17,'#a87450');R(x-20,y-10,40,1,'#6e4a36');for(let i=0,a=-17;a<4;i++,a+=2)R(x+a,y-22-(i%3===0?1:0),2,11+(i%3===0?1:0),['#c4605a','#e0b468','#5f8a88','#80649c','#d8c4a0'][i%5]);R(x-18,y-11,22,1,'#54382c');ov(x+12,y-17,6,6,(a,b,e)=>e>.88?'#d8a878':(a+b)%2?'#6e4a3a':'#5a3a30');R(x-15,y-33,30,6,'#c4605a');R(x-15,y-33,30,1,'#e48c7c');R(x+11,y-33,4,6,'#96444a');ov(x-3,y-34,10,2,(a,b,e)=>e<.35?'#ecc870':e>.6&&e<.75?'#5a5268':'#34303f');R(x+9,y-38,2,5,'#d8d0c0');R(x+4,y-36,6,1,'#d8d0c0');}},
 fire:{name:'Fireplace',cost:200,w:58,h:56,f({R,ov,pix},x,y){const B=['#b87460','#9c5a4c','#7a4440'];R(x-26,y-46,52,43,B[1]);for(let j=0;j<43;j+=5){R(x-26,y-46+j,52,1,B[2]);for(let i=(j/5%2)*5+2;i<52;i+=10){R(x-26+i,y-46+j,1,5,B[2]);if(hs(i,j)>.6)R(x-25+i,y-45+j,8,4,B[0])}}R(x-29,y-50,58,1,'#e0b484');R(x-29,y-49,58,3,'#b07e54');R(x-28,y-46,56,1,'#6e4a36');ov(x,y-20,16,13,'#3a2428');R(x-16,y-20,33,16,'#3a2428');R(x-28,y-4,56,1,'#c4b4b0');R(x-28,y-3,56,3,'#94888c');R(x-28,y,56,1,'#5c5460');R(x-12,y-9,25,3,'#8a5a3c');R(x-10,y-6,21,2,'#6a4230');for(const a of[-12,10])R(x+a,y-9,3,3,'#c89868');const sock=(a,c)=>{R(x+a,y-46,6,2,'#ecdcc0');R(x+a,y-44,5,7,c);R(x+a,y-38,8,4,c)};sock(-24,'#5f8a88');sock(12,'#c4605a');pix(['..aaaa..','.abbbba.','abbcbbba','abbccbba','.abbbba.','..aaaa..'],{a:'#d8a860',b:'#f0e0bc',c:'#4a302c'},x-4,y-56);R(x-20,y-55,3,5,'#ecdcc0');R(x-19,y-57,1,2,'#ffd080');R(x-15,y-53,3,3,'#ecdcc0');R(x-14,y-55,1,2,'#ffd080');pix(['.a.a.','aabaa','.aba.','.ttt.','.ttt.'],{a:'#7fa05f',b:'#557a50',t:'#c87850'},x+16,y-55)}},
 moon:{name:'Moon lamp',cost:90,w:36,h:58,f({R,ov},x,y){ov(x,y-1,10,2,'#6e4a36');ov(x,y-2,9,1,'#a87450');R(x-1,y-20,2,18,'#a87450');R(x,y-20,1,18,'#7a5236');ov(x,y-37,17,18,(a,b)=>Math.hypot(a-8,b+4)<14.5?null:Math.hypot(a-9,b+4)<17?'#fff0c0':a<-11?'#e8c070':'#f8dc98');for(const[a,b]of[[-11,-33],[-6,-25],[-12,-42]])ov(x+a,y+b,1,1,'#e4bc6c');R(x+4,y-48,1,9,'#b89c74');for(const[a,b]of[[0,-2],[-1,-1],[0,-1],[1,-1],[-2,0],[-1,0],[0,0],[1,0],[2,0],[-1,1],[1,1]])R(x+4+a,y-37+b,1,1,'#ffe8a4')}},
 pouf:{name:'Kitty pouf',cost:60,w:40,h:32,f({R,ov,pix},x,y){ov(x,y-1,18,3,'#0002');for(const s of[-1,1])for(let i=0;i<9;i++)R(x+s*11-(i>>1)-(s<0?1:0),y-29+i,i+1,1,i>3&&s?'#dc9c98':'#b4a4b8');ov(x,y-13,18,12,(a,b,e)=>a/18+b/12>.75?'#8a7a94':a/18+b/12<-.8?'#cfc2d0':'#b0a0b6');for(const s of[-1,1]){R(x+s*8-2,y-14,4,1,'#4a3c54');R(x+s*8-(s<0?3:-2)-(s<0?0:0),y-15,1,1,'#4a3c54');R(x+s*8+(s<0?2:-3),y-15,1,1,'#4a3c54');R(x+s*13-1,y-10,3,2,'#dc9c98')}pix(['ppp','.p.','k.k'].slice(0,2),{p:'#dc8c94'},x-1,y-11);R(x-2,y-9,2,1,'#4a3c54');R(x+1,y-9,2,1,'#4a3c54')}},
 kotatsu:{name:'Warm blanket table',cost:160,w:62,h:32,f({R,ov,pix},x,y){ov(x,y-1,29,3,'#0002');for(let j=0;j<18;j++){const n=20+Math.round(j*.45);for(let a=-n;a<=n;a++){const u=((a+60)>>2),v=j>>2,k=(u+v)%2;R(x+a,y-19+j,1,1,j>15?'#e8d0a0':a>n-6?(k?'#8c4450':'#5a6c84'):k?'#b8606a':'#7488a0')}}R(x-24,y-23,48,1,'#e0b484');R(x-24,y-22,48,3,'#b07e54');R(x-23,y-19,46,1,'#6e4a36');ov(x-10,y-25,7,2,'#7298a4');ov(x-10,y-26,6,1,'#a8c4c8');for(const[a,b]of[[-13,-28],[-8,-28],[-10,-30]]){ov(x+a,y+b,2,2,(i,j)=>i+j>1?'#c8702c':'#e8944c');R(x+a,y+b-2,1,1,'#6d8f5e')}R(x+7,y-28,7,5,'#ecdcc0');R(x+12,y-28,2,5,'#ccb48c');R(x+14,y-27,2,1,'#ecdcc0');R(x+15,y-26,1,2,'#ecdcc0');}},
 hammock:{name:'Window hammock',cost:100,w:54,h:36,f({R,ov},x,y){for(const s of[-1,1]){ov(x+s*22,y-33,2,2,(a,b,e)=>a+b<-1?'#dcecec':'#9cb8c0');for(let i=0;i<20;i++)R(x+s*(22-i*.12),y-31+i,1,1,'#b89c74')}for(let a=-21;a<=21;a++){const d=Math.round(8*(1-Math.pow(a/21,2)));R(x+a,y-13+d,1,2,'#f0e2c4');R(x+a,y-11+d,1,5,(a+42)%7<4?'#7fa39a':'#e0cca0');R(x+a,y-7+d,1,1,'#55786f')}for(let a=-18;a<19;a+=4)R(x+a,y-6+Math.round(8*(1-Math.pow(a/21,2))),1,2,'#e0cca0')}},
 steps:{name:'Wall steps',cost:80,w:60,h:46,f({R,ov},x,y){const s=(a,b,c)=>{R(x+a,y+b,18,1,'#e0b484');R(x+a,y+b+1,18,3,'#b07e54');R(x+a,y+b+4,18,1,'#6e4a36');R(x+a+1,y+b-1,16,1,c[0]);R(x+a+2,y+b-2,14,1,c[1]);for(const k of[3,13]){R(x+a+k,y+b+5,2,3,'#7a5640')}};s(-28,-8,['#c4605a','#e08c80']);s(-9,-23,['#5f8a88','#8ab0a8']);s(10,-38,['#c8954a','#ecc67c'])}},
 clock:{name:'Cat clock',cost:60,w:28,h:44,f({R,ov,pix},x,y){for(const s of[-1,1])for(let i=0;i<7;i++)R(x+s*7-(i>>1),y-43+i,i+1,1,i>3?'#d88c94':'#4a4458');ov(x,y-32,11,8,(a,b)=>a+b>10?'#363246':'#4a4458');for(const s of[-1,1]){ov(x+s*5,y-34,3,2,'#f0d888');R(x+s*5+1,y-36,1,4,'#2a2636')}R(x-1,y-30,3,1,'#d88c94');ov(x,y-17,10,9,(a,b,e)=>e>.8?'#4a4458':'#f0e2c4');for(const[a,b]of[[0,-6],[0,6],[-6,0],[6,0]])R(x+a,y-17+b,1,1,'#8a6a54');R(x-3,y-26,7,2,'#c4605a');R(x-1,y-25,2,2,'#ecc870');for(let i=0;i<9;i++)R(x+Math.sin(i*.45)*3,y-8+i,2,1,'#4a4458')}},
 hang:{name:'Hanging plant',cost:40,w:34,h:44,f({R,ov},x,y){for(let i=0;i<18;i++){R(x-i*.45,y-43+i,1,1,'#d8c4a0');R(x+i*.45,y-43+i,1,1,'#d8c4a0')}ov(x,y-22,10,5,(a,b,e)=>hs(a>>1,b>>1)>.5?'#7fa05f':'#557a50');R(x-9,y-22,18,2,'#f0e2c4');for(let j=0;j<8;j++){const n=9-Math.round(j*j*.07);R(x-n,y-20+j,n*2,1,j===2||j===3?'#c4605a':'#dcc69c');R(x+n-3,y-20+j,3,1,j===2||j===3?'#96444a':'#b89c70')}for(const[a,l]of[[-13,20],[-10,12],[12,17],[9,9],[-6,26]])for(let j=0;j<l;j+=3){R(x+a+(j%2),y-22+j,1,3,'#4c6c44');R(x+a-1+(j%6?2:0),y-21+j,3,2,j%6?'#7fa05f':'#9cbc72')}}},
 // the owner's own drawing: big leaves with holes in a clay pot
 monstera:{f({ov,pix},x,y){ov(x,y-1,13,2,'#0002');pix('.......................................ddd|....................................dddhhhdd|..................................ddhhhhhdhhdd|.................................dhhhhhddhhhhldd|................................dhhhhhdhhhhllllld|...........................ddd.dhhhhhhhhlllllllld|.......dddddddd...........dhhhddhhhhhhlllddddddddd|......dhhhhhhhhd.........dhhhhhdhhhhlllddvlllllllld|.....dhhhhhhhhhhd........dhhhhhhhhlllvvvvllllllllld|....dhhhhhhhhhhhhd...dddddhhhhhllvvvvllllldddlllllld|...dhhhhhhhhhhhhhd..dlllllhhhlddlllvlllllddd.dddllmd|..dhhhhhhhhhhhhhhd.dlllllllllddlllllvvlllmmmddddddmd|.dhhhhhhhhhhhhllhhdllllllllllddllldlvlvvvvvvvvvmd.d|.dhhhhhhhhhhllllvvllllllllllldlllldlvldlvmmmmmmmmdd|.dhhhddddddlllllvlvvvvvvllllllllllllvldllvvmmmmmmmmd|..ddddddlvvvvvvvvlllllllvlllllllllllvlddmmmvmmmmmmd|...ddhlllllllllvlllllddlllllldlllllvmmddmmmmvvmmmmd|.ddhlllllddlllvvlllllldddllmmddlllmmmmddmmmmmmvmmd|dhllllldd..dllvlvvllllllddmmmddddmmmmmmddmmmmmmmmd|dllllld..ddllvllllvlllllmddmmdmd.ddmmmmmdmmmmmmmd|dlllld.ddllvvvllllvldlmmmd.dmdmd...ddddd.dddddddmd|dllld.dllvvlvlldlllvddmmmmd.ddmd...dd...........d|.dld.dllvlllvllddlmmvdmmmmmd.dhd..dhhddd|.dlddllllllvlllddmmmmddmmmmddhd.ddhhhhhhd|..ddlllllllvlllmddmmmddmmdd.dhddhhhhhhhhldd|...dllllllvmmmmmddmmmmdmdhhddhddhhhhhhllllld|....dlllllvmmmmmddmmmmddmhhhhddhhhhhlllllllld|.....dllmvmmmmmmddmmmmdmhhhhhddhhhhllllllllld|......dmmmmmmmmmddmmmdmhhhhhhhdhllllllllllllld|.......dmmmmmmmmdmmdmdhhhhhhhhvhllllllllllllld|.......dmmmddddd.dddmdhhhhhhhhhvlllllddddddlld|........dmd.........ddhhhhhhlllvlllllllllddddld|.........d...........dhhhhllllllvvvvvvvvlllldd|.....................dhhhllllllllvllllllvvlllmd|............dddddddddldlllllllllvvllllddllllmmd|...........dhllmmllllmdllllllllvllvllld.ddmmmmd|...........dhllmmmmmdldlllllllvldlvvllldd.dmmmd|...........dddddddmddlldlllllvlddllvvvvmmdddmmd|.........ddhhd...dld.dldllllvlldlllvmmmvvmmddmd|........dhhhhhddd.d..dlddlllllldlllmvmmmmvmmdmd|.......dhhhhhlllld.d.dllddllllllldmmvmmmmmmmdd|.......dhhhllvlllldmddllddddlldmmdmmmvmmmmmmd|......dhhhllvllllldmddlldllddlmdmdmmmvmmmmmmd|......dhlllvlllllmddddhhdlllddddmmmmmmvmmmmd|......dllllllllmmd.dhhhhhhllmddmdmmmmmmvmmd|......dlllvlllmmmd.dhhhhvlllmdddmddmmmmvmmd|......dlllllmmmddmd.dhllvlllldmmvmhddddmmd|......dlllmmddd..dmddlllvllmmdmhhhvvvd.dmd|......dldddd.....dmddlllvmmmddhhlllllld.d|.......d..........dmdllmvmmmdddddlllmmd|..................dllllmmmmmdmd..ddddd|...................dllmmmmmmmd|....................dmmmmmmmd|...............k..sssssssssssss..k|..............kqsssssssssssssssssqk|..............kqqqqqqqqqqqqqqqqqqqk|..............kqppppppppppppooooook|...............kqpppppppppppoooook|...............kqpppppppppppoooook|................kqppppppppppooook|................krrrrrrrrrrrrrrrk|................kqppppppppppooook|................kqppppppppppooook|................kqppppppppppooook|................kqppppppppppooook|................kqppppppppppooook|................kqppppppppppooook|.................kqpppppppppooook|.................kqppppppppooook|.................krrrrrrrrrrrrrk|..................kkrrrrrrrrkkk|....................kkkkkkkk'.split('|'),{h:'#94bd84',l:'#6d9c69',m:'#527d55',d:'#2c4a3b',v:'#c0dfae',p:'#c4703f',q:'#e29a66',o:'#a05632',r:'#7c3f26',s:'#3f241c',k:'#5e2f1f'},x-24,y-72)}},
 monst:{name:'Kitty pot plant',cost:50,w:42,h:50,f({R,ov,pix},x,y){ov(x,y-1,11,2,'#0002');const L=(cx,cy,a,b,s)=>{for(let i=0;i<Math.abs(cy+16);i++)R(x+(cx*(i/Math.abs(cy+16))),y-15-i,1,1,'#55784a');ov(x+cx,y+cy,a,b,(i,j,e)=>{if(s*i>a*.35&&Math.abs(j)%4===3)return null;return Math.abs(j)<1&&s*i>-a*.7?'#a4c480':i+j>a*.55?'#4a7048':i+j<-a*.6?'#8cb06c':'#648c56'})};L(-11,-30,9,7,-1);L(11,-33,9,7,1);L(0,-41,8,7,1);L(-3,-24,7,5,-1);L(14,-22,6,4,1);for(const s of[-1,1])for(let i=0;i<4;i++)R(x+s*7-(i>>1),y-19+i,i+1,1,'#e6c4a8');for(let j=0;j<16;j++){const n=11-Math.round(Math.pow(j/15,3)*3);R(x-n,y-16+j,n*2,1,'#e6c4a8');R(x-n,y-16+j,1,1,'#f6e2cc');R(x+n-4,y-16+j,4,1,'#c49c80')}R(x-6,y-10,3,1,'#5a3c38');R(x+3,y-10,3,1,'#5a3c38');R(x-1,y-8,2,1,'#c87474');R(x-9,y-8,2,1,'#dc9c90');R(x+6,y-8,2,1,'#dc9c90')}}
};
  // what moves, drawn over the still picture. t: seconds, 0 when nothing may move
  const LIVE = {
    tank({ R, pix }, x, y, t) {
      const swim = (rows, c, mid, wide, row, speed, o) => { const a = Math.sin(t * speed + o), left = Math.cos(t * speed + o) < 0, r = left ? rows.map(v => [...v].reverse().join('')) : rows; pix(r, c, Math.round(x + mid + a * wide), Math.round(y + row + Math.sin(t * .9 + o) * 1.4)); };
      swim(['f...ff..', 'ff.ffff.', 'fffffwkf', 'ff.ffff.', 'f...ff..'], { f: '#e8945c', w: '#fff0d8', k: '#3a2430' }, -4, 13, -43, .32, 0); swim(['p...pp..', 'pp.pppp.', 'ppppppkp', 'pp.pppp.', 'p...pp..'], { p: '#ecc864', k: '#3a2430' }, -4, 11, -34, .23, 2.6);
      for (let i = 0; i < 4; i++) { const k = (t * .12 + i / 4) % 1; R(x + [5, -11][i & 1] + Math.round(Math.sin(k * 9 + i)), y - 28 - Math.round(k * 19), 1, 1, '#d8f0ec'); }
    },
    fire({ R, q }, x, y, t) {
      const f = 1 + (t ? .07 * Math.sin(t * 5.3) + .05 * Math.sin(t * 8.9) : 0); for (const [c, n, H] of [['#d8603c', 10, 20], ['#f0984c', 7, 14], ['#ffd888', 4, 8]]) { const h = Math.round(H * f); for (let j = 0; j < h; j++) { const k = Math.round(n * Math.sin(Math.pow(j / h, .75) * Math.PI * .55 + .2) * (j < h * .2 ? .7 : 1)), wob = Math.round(Math.sin(j * .8 + n - t * 4) * 1.4 * (1 - j / h)); R(x + wob - k, y - 9 - h + j, k * 2 + 1, 1, c); } }
      glow(q, x, y - 14, 44, 26, '#ff9a50', .1 * f);
    },
    moon({ q }, x, y, t) { glow(q, x - 3, y - 36, 36, 34, '#ffe2a0', .1 + (t ? .025 * Math.sin(t * .9) : 0)); },
    clock({ R }, x, y, t) { // the real time. The tail and the eyes keep the beat
      const d = new Date(), hand = (turn, l) => { for (let i = 1; i <= l; i++) R(x + Math.round(Math.sin(turn * 2 * Math.PI) * i), y - 17 - Math.round(Math.cos(turn * 2 * Math.PI) * i), 1, 1, '#4a302c'); }; R(x, y - 17, 1, 1, '#4a302c'); hand(d.getMinutes() / 60, 6); hand((d.getHours() % 12 + d.getMinutes() / 60) / 12, 4);
      const s = t ? Math.sin(t * 2.6) : 0; for (const e of [-5, 5]) R(x + e + Math.round(s * 1.4), y - 36, 1, 4, '#2a2636'); for (let i = 0; i < 9; i++) R(x + Math.round(Math.sin(i * .45) * 1.5 + s * i * .5), y - 8 + i, 2, 1, '#4a4458');
    },
    record({ R, pix, q }, x, y, t) {
      const a = t * 3; R(x - 3 + Math.round(Math.cos(a) * 7), y - 34 + Math.round(Math.sin(a) * 1.2), 2, 1, '#8a82a0');
      const note = (rows, c, X, o) => { const k = (t * .16 + o) % 1; q.globalAlpha = t ? Math.sin(k * Math.PI) : 1; pix(rows, { n: c }, X + Math.round(Math.sin(k * 6 + o) * 2), y - 39 - Math.round(t ? k * 13 : 3)); q.globalAlpha = 1; }; note(['..nn', '..n.', 'nnn.', 'nnn.'], '#f0d080', x - 14, 0); note(['.nnn', '.n.n', 'nn.n', 'nnnn'], '#e8a4a0', x + 14, .5);
    },
    kotatsu({ R, q }, x, y, t) { for (let i = 0; i < 3; i++) { const k = (t * .22 + i / 3) % 1; q.globalAlpha = .6 * Math.sin((t ? k : .5) * Math.PI); R(x + 9 + (i & 1) + Math.round(Math.sin(k * 6 + i)), y - 30 - Math.round(k * 9), 1, 2, '#ece0cc'); } q.globalAlpha = 1; }
  };
  const halo = {}; function glow(q, x, y, a, b, c, k) { // soft light in a few steps
    const n = c + a; if (!halo[n]) { const s = document.createElement('canvas'), g = s.getContext('2d'); s.width = a * 2 + 1; s.height = b * 2 + 1; g.fillStyle = c; for (const [m, v] of [[1, .35], [.72, .35], [.45, .3]]) { g.globalAlpha = v; const B = Math.round(b * m); for (let j = -B; j <= B; j++) { const w = Math.round(a * m * Math.sqrt(1 - (j / (B + .5)) ** 2)); g.fillRect(a - w, b + j, w * 2 + 1, 1); } } halo[n] = s; }
    q.globalAlpha = k; q.drawImage(halo[n], Math.round(x) - a, Math.round(y) - b); q.globalAlpha = 1;
  }
  const kept = {}; function still(id) { // the painted picture, kept
    if (kept[id]) return kept[id]; const p = find(id), c = document.createElement('canvas'); c.width = p.w + 20; c.height = p.h + 14; D[id].f(kit(c.getContext('2d', { willReadFrequently: true })), c.width >> 1, p.h + 8); return kept[id] = c;
  }
  function nook(q, id, cat, x, y) { // a cat inside the tent or the strawberry: only what the opening shows. False for every other cat
    const p = OPEN[id] && all().find(p => p.id === id); if (!p) return false; const c = still(id), n = id + '+'; if (!kept[n]) { const o = kept[n] = document.createElement('canvas'), g = o.getContext('2d'); o.width = c.width; o.height = c.height; const m = c.getContext('2d').getImageData(0, 0, c.width, c.height), d = m.data; for (let i = 0; i < d.length; i += 4) if ((d[i] << 16) + (d[i + 1] << 8) + d[i + 2] !== OPEN[id]) d[i + 3] = 0; g.putImageData(m, 0, 0); }
    const o = kept.now ||= document.createElement('canvas'), g = o.getContext('2d'), X = p.x - (c.width >> 1), Y = p.y - find(id).h - 8; o.width = c.width; o.height = c.height; g.drawImage(kept[n], 0, 0); g.globalCompositeOperation = 'source-atop'; g.drawImage(cat, x - X, y - Y); q.drawImage(o, X, Y); return true;
  }
  const OPEN = { tent: 0x4e3238, berry: 0x5a2c34 }; // the dark inside, which a cat covers
  function draw(q, id, x, y, t = 0) { const c = still(id), p = find(id); q.drawImage(c, x - (c.width >> 1), y - p.h - 8); LIVE[id]?.(kit(q), x, y, t); }
  function tree(q, id, x, t1, t2, t3) { T[id].f(kit(q), x, t1, t2, t3); }
  function thumb(o) { // for the shop
    const c = document.createElement('canvas'), q = c.getContext('2d'); c.setAttribute('aria-hidden', 'true'); c.width = 68; c.height = 52; q.fillStyle = '#2b3350';
    if (o.shape) { c.width = 136; c.height = 104; q.fillStyle = '#2b3350'; q.fillRect(0, 0, 136, 104); tree(q, o.id, 68, 37, 66, 91); c.style.imageRendering = 'auto'; }
    else if (o.h > 60) { c.width = 102; c.height = 78; q.fillStyle = '#2b3350'; q.fillRect(0, 0, 102, 78); draw(q, o.id, 48, 39 + (o.h >> 1)); }
    else if (o.h > 47) { c.width = 85; c.height = 65; q.fillStyle = '#2b3350'; q.fillRect(0, 0, 85, 65); draw(q, o.id, 42, 32 + (o.h >> 1)); } else { q.fillRect(0, 0, 68, 52); draw(q, o.id, 34, 26 + (o.h >> 1)); } return c;
  }

  /* ---------- where they are ---------- */
  let K, drag = null, fresh = {}, last = 0; // K: what catroom.js and decor.js lend. fresh: just put down, a cat should come and look
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mine = () => Decor.placed(K.here());
  function settle(id, x, y) { // the closest place where it can be: on the wall, or on the floor and not inside the furniture of the room
    const p = find(id), G = Roam.ground(), [w, h] = K.size(); if (!G) return null; const back = G.floor.y0, side = Math.min(p.w >> 1, w >> 1);
    if (p.wall) return { x: Math.round(clamp(x, side, w - side)), y: Math.round(clamp(y, p.h + 2, back - 18)) };
    const X = clamp(x, p.hw + 2, w - p.hw - 2), Y = clamp(y, back - 4, h - 3), bad = (a, b) => G.block.some(([l, r, t, u]) => a > l - p.hw * .5 && a < r + p.hw * .5 && b > t && b < u); if (!bad(X, Y)) return { x: Math.round(X), y: Math.round(Y) };
    let best = null, far = 1e9; for (let b = back - 4; b <= h - 3; b += 2) for (let a = p.hw + 2; a <= w - p.hw - 2; a += 3) { const d = Math.hypot(a - X, (b - Y) * 1.3); if (d < far && !bad(a, b)) { far = d; best = { x: a, y: b }; } } return best || { x: Math.round(X), y: Math.round(h - 3) };
  }
  const all = () => { const [w, h] = K.size(); return Object.entries(mine()).map(([id, at]) => { const s = find(id) && settle(id, at[0] * w, at[1] * h); return s && { id, ...s, hw: find(id).hw, wall: find(id).wall }; }).filter(Boolean); };
  const floor = () => K ? all().filter(p => !p.wall) : []; // for roam.js
  function start(id) { // a good first place: in nobody's way, and hiding as little as possible
    const p = find(id), [w, h] = K.size(), G = Roam.ground(); if (!G) return [.5, p.wall ? .4 : .8]; const S = Object.entries(K.spots()), full = K.full(), others = all().filter(o => o.id !== id), lap = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c));
    const pre = K.here() === 'cozy' && { clock: [w * .5, K.Y().sill + 50], hammock: [w * .24, K.Y().shelf + 46], hang: [w * .52, K.Y().shelf + 53], steps: [w * .7, K.Y().sill + 53], monstera: [w * .69, G.floor.y0 + 16] }[id]; if (pre) { const s = settle(id, ...pre); return [s.x / w, s.y / h]; }
    let best = null, low = 1e9; for (let y = p.wall ? p.h + 4 : G.floor.y0 - 4; y <= (p.wall ? G.floor.y0 - 18 : h - 4); y += 4) for (let x = (p.w >> 1) + 1; x <= w - (p.w >> 1) - 1; x += 5) { const s = settle(id, x, y); if (!s || Math.abs(s.x - x) > 3 || Math.abs(s.y - y) > 3) continue;
      let v = p.wall ? Math.abs(y - h * .3) * .8 + Math.max(0, w * .3 - Math.min(x, w - x)) * .8 : (y - G.floor.y0) * .6; for (const [n, c] of S) { const o = lap(x - p.w / 2, x + p.w / 2, c.x - 17, c.x + 17) * lap(y - p.h, y, c.y - 32, c.y), front = !p.wall && y >= c.y; v += o * (full.has(n) ? 1 : .25) * (front ? p.h > 60 ? 2 : .5 : .3); if (!p.wall && Math.abs(c.y - y) < 8 && Math.abs(c.x - x) < p.hw + 14) v += full.has(n) ? 160 : 50; }
      for (const o of others) { const q = find(o.id); v += lap(x - p.w / 2, x + p.w / 2, o.x - q.w / 2, o.x + q.w / 2) * lap(y - p.h, y, o.y - q.h, o.y) * .5; } if (v < low) { low = v; best = [x / w, y / h]; } }
    return best || [.5, p.wall ? .4 : .85];
  }
  function props(t) { // [depth, how to draw it]: things on the wall first, the others by how far in front they stand
    if (!K) return []; return all().flatMap(p => { const held = drag?.id === p.id, z = p.wall ? -9 + p.y / 1000 : K.deep(p.y) - .0005, L = [[z, q => { if (held) { q.fillStyle = '#ffd35c'; const n = find(p.id).w >> 1; for (let i = -n; i <= n; i += 3) q.fillRect(p.x + i, p.y + 2, 2, 1); } draw(q, p.id, p.x, p.y, t); }]];
      return L; });
  }
  function hit(x, y) { let best = null; for (const p of all()) { const o = find(p.id), z = p.wall ? 0 : p.y; if (Math.abs(x - p.x) <= Math.max(o.w / 2, 12) && y > p.y - o.h - 3 && y < p.y + 6 && (!best || z >= best.z)) best = { ...p, z }; } return best; }
  function down(x, y) { const p = hit(x, y); if (!p) return false; drag = { id: p.id, dx: p.x - x, dy: p.y - y, x, y }; return true; }
  function move(x, y) { if (!drag) return false; if (!drag.on && Math.hypot(x - drag.x, y - drag.y) < 3) return false; drag.on = 1; const s = settle(drag.id, x + drag.dx, y + drag.dy), [w, h] = K.size(); if (s) mine()[drag.id] = [s.x / w, s.y / h]; return true; }
  function up() { const d = drag; drag = null; if (d?.on) return d.id; return null; }
  const came = id => { if (id in NAP) fresh[id] = 0; };
  function tick(calm) { if (calm || !Object.keys(fresh).length) return; const t = performance.now() / 1000; if (t < last + 3) return; last = t; for (const id in fresh) if (Roam.inside(id) || !mine()[id] || ++fresh[id] > 12) delete fresh[id]; else Roam.invite(id); }
  const busy = () => !!drag?.on, moves = () => K && all().some(p => LIVE[p.id]);
  return { LIST, TREES, NAP, find, mount(k) { K = k; }, thumb, tree, draw, floor, start, props, nook, down, move, up, came, tick, busy, moves, _: { all, settle } };
})();
