// OBSIDA screens 4 and 5. VERSION 2.2: the prices, a step before the order; the rendered silver from the fourth screen on. 2.1: silver, ash and ember are three renders of the card (video/metals.js, made by relief.py and metal.py), no longer colours laid over one picture. 2.0: fifth screen: the mountain sinks, the card comes nearer, the visitor writes his name on it and picks the metal. Before, screen 4, second variant. VERSION 1.3: the wave stays on the card, no ring round it. 1.2: the wave of light of the third screen (pulse() in wf6.py) fills the ribbons. 1.1: a soft line of light. 1.0: the card stands still, a discharge runs along its ribbons; the camera goes round the mountain (film fly4, no card in it) and the words stand in the space round it, so they swing past with the turn. Made from fly.js 2.3
{const root=document.querySelector(".volc"),$=q=>root.querySelector(q),pin=$(".pin"),c=$("canvas"),film=$(".film canvas").parentNode,still=matchMedia("(prefers-reduced-motion:reduce)").matches;
// pictures of the film, 24 a second, the same numbers as in fpath.py: the way in, then at each stop a loop of 90 with a flight to the next one behind it
const FPS=24,IN=84,LOOP=90,FLY=[120,120,120,120],RISE=62,STOP=[];for(let a=IN,i=0;i<5;i++){STOP.push([a,a+LOOP]);a+=LOOP+(FLY[i]||0)}
const KINDS=["mv","fz","lm","me","hu"],big=KINDS.map(k=>$(`.t.${k}:not(.up)`)),small=KINDS.map(k=>$(`.t.up.${k}`)),steps=[...root.querySelectorAll(".steps button")],TINT=[[1,.50,.12],[.16,.52,1],[1,.50,.12],[.08,.80,.38],[1,.62,.30]],PLACE=[.5,.70,.30]; // TINT: colour of the light at each stop. PLACE: centre and width of the card, shares of the picture
const front=small[0].parentNode,tall=matchMedia("(max-aspect-ratio:4/3)");
const DEEP=[46,30]; // how far from the camera the big and the small words hang, 1 = 100 m: the nearer, the faster they pass
const ss=(x,a,b)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},stepAt=p=>Math.min(6,Math.floor(p*6.55)); // the last stop gets a little more room: the page leaves it by scrolling on
const near=f=>{let i=0;while(i<4&&f>=STOP[i][1])i++;return i}; // the stop the film is at or flies to
console.assert(STOP[4][1]===1014&&near(0)===0&&near(173)===0&&near(174)===1&&stepAt(0)===0&&stepAt(1)===6,"stops");
const gl=c.getContext("webgl",{premultipliedAlpha:true,alpha:true});let P;
if(gl){const sh=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);return o};P=gl.createProgram();
  gl.attachShader(P,sh(gl.VERTEX_SHADER,"attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}"));
  // two places of the film at once (s old, n new) melt into each other by x; upper half picture, lower half matte: what is not solid is only added light, the words behind show through
  // then the card: Q turns a place of the screen into a place on the card (0..1). card: its picture, below it the same card as the third screen leaves it (warm: how much of that). light: 12 lamps along the ribbons (w) and the crater (fire), rendered one by one in Blender, added here. map: for every point of the card how far it is from the middle line of its ribbon (red), how far along it (green), which ribbon (blue). run: up to three waves: place on the ribbons, strength
  gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 u;uniform sampler2D s,n,i,card,light,map;uniform float x,ice,warm;uniform mat3 Q;uniform vec3 w[4],tint;uniform vec2 fire;uniform vec2 run[3];uniform sampler2D name,metals;uniform vec4 fin;uniform float sink;
vec4 k(sampler2D t,vec2 u){float m=smoothstep(.05,.95,texture2D(t,vec2(u.x,.501+u.y*.498)).g);vec3 b=vec3(8.,8.,11.)/255.;return vec4(max(texture2D(t,vec2(u.x,u.y*.499)).rgb-b*1.15,0.)+b*m,m);}
// the lamps were rendered on a card with a printed name: their light is taken from below it. fin: metal before, metal now, how far the change has gone over the card, 1 = order screen. metals: the three renders, one below the other
float inName(vec2 c){return step(.045,c.x)*step(c.x,.385)*step(.835,c.y)*step(c.y,.935);}
vec3 metal(vec2 c,float id){return texture2D(metals,vec2(c.x,(clamp(c.y,.002,.998)+floor(id+.5))/3.)).rgb;}
vec3 L(vec2 c,float n){c=clamp(c,.003,.997);if(inName(c)>0.)c.y=.945;return texture2D(light,vec2(c.x,(c.y+n)/5.)).rgb;}
void main(){vec3 q=Q*vec3(u,1.);vec2 c=q.xy/q.z,z=vec2(1.586,1.),d=abs(c-.5)*z-z*.5+.059;float in_=smoothstep(.0035,-.0035,length(max(d,0.))+min(max(d.x,d.y),0.)-.059);
 vec2 U=vec2(u.x,u.y-sink*.40);vec4 a=vec4(0.);if(U.y>0.){a=k(n,U);a=x<1.?mix(k(s,U),a,x):a;a*=(1.-sink*.58)*mix(1.,smoothstep(0.,.35,U.y),min(1.,sink*8.));}
 a.rgb*=1.-in_;a.a=mix(a.a,1.,in_);
 if(in_>0.){vec3 I=vec3(1.,0.,0.);float on=0.,v=0.;vec2 p=c;
  if(ice>0.){I=texture2D(i,c).rgb;float t=I.r*1.15,g=ice*1.42;on=smoothstep(t,t+.03,g);v=on*I.g*(.35+.65*smoothstep(t,t+.45,g)); // a point freezes, then the ice on it thickens
   vec2 e=vec2(.0016,0.);p+=vec2(texture2D(i,c+e.xy).b-texture2D(i,c-e.xy).b,texture2D(i,c+e.yx).b-texture2D(i,c-e.yx).b)*.006*on;}  // the card is seen through the ice, a little bent
  vec3 f=L(p,4.),o=mix(metal(p,fin.x),metal(p,fin.y),smoothstep(0.,.12,fin.z*1.5-c.x-c.y*.25));   // a new metal runs over the card from the left
  {vec2 nq=(p-vec2(.045,.83))/vec2(.50,.115);if(nq.x>0.&&nq.x<1.&&nq.y>0.&&nq.y<1.){vec3 T=texture2D(name,nq).rgb;float up=texture2D(name,nq-vec2(.0022,.017)).g,dn=texture2D(name,nq+vec2(.0022,.017)).g;                      // his name: red = ink, green = relief, blue = heat
    float metal_=fin.y;vec3 ink=metal_>.5&&metal_<1.5?vec3(.80,.83,.88):metal_>1.5?vec3(.06,.020,.012):vec3(.022,.024,.032);o=mix(o,ink,T.r*.93);o+=(up-dn)*vec3(.62,.58,.54)*-.95*(1.-T.b);
    vec3 hot=mix(vec3(1.,.30,.04),vec3(1.,.93,.72),smoothstep(.55,1.,T.b));o=mix(o,hot,T.r*smoothstep(0.,.5,T.b));o+=vec3(1.,.36,.08)*T.b*(1.-T.r)*.55;}}
  o=1.-(1.-o)*(1.-clamp(vec3(1.,.36,.12)*dot(f.rg,fire)*(1.-fin.w)*.6*(.08+o*1.5),0.,1.));                                                              // the crater from the side where it is now
  if(warm>0.)o=mix(o,texture2D(card,vec2(c.x,.5+clamp(c.y,.002,.998)*.5)).rgb,warm);
  if(on>0.){float l=dot(o,vec3(.3,.6,.1)),t=I.r*1.15,g=ice*1.42;o=mix(o,vec3(.84,.95,1.10)*l,.62*on);                          // cold takes the warm colour away
   o=mix(o,vec3(.84,.93,1.)*(.52+.62*I.b),clamp(v*1.05,0.,.90));o+=vec3(.8,.92,1.)*smoothstep(.62,.80,I.b)*v*.55;              // white body and glints of the crystals
   o+=vec3(.55,.8,1.)*exp(-abs(g-t-.012)*70.)*.35*step(ice,.999);}                                                             // wet bright line where it is freezing now
  float e=dot(L(p,0.),w[0])+dot(L(p,1.),w[1])+dot(L(p,2.),w[2])+dot(L(p,3.),w[3]);                                             // the metal, the chip and the raised numbers lit by the discharge
  o=1.-(1.-o)*exp(-(tint*.7+.3)*e*(.12+o*.8));
  vec3 M=texture2D(map,c).rgb;float D=M.r*.085,R=0.;                                                                    // the line: long soft tail, soft head, nothing outside the ribbon
  float C=0.;for(int n=0;n<3;n++){float y=M.g-run[n].x;R+=run[n].y*(y>0.?exp(-y*y*494.):exp(-y*y*25.));C+=run[n].y*exp(-(y+.02)*(y+.02)*400.);}
  vec2 e_=abs(c-vec2(.804,.176))*z-vec2(.114,.089)+.02;float chip=smoothstep(-.004,.004,length(max(e_,0.))-.02),m_=smoothstep(.0735,.0665,D)*chip;                 // the chip lies on the ribbon
  o=mix(o,mix(tint,mix(tint,vec3(1.,.97,.92),.78),min(1.,C)*.85),min(1.,R)*m_);o+=tint*min(1.,R)*smoothstep(.0845,.0700,D)*.20*chip;a.rgb+=o*in_;}
 gl_FragColor=a*smoothstep(1.,.93,u.y);}`));
  gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(gl.getAttribLocation(P,"a"),2,gl.FLOAT,false,0,0);
  for(const i of[0,1,2,3,4,5,6,7]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR)}
  ["s","n","i","card","light","map","name","metals"].forEach((k,i)=>gl.uniform1i(gl.getUniformLocation(P,k),i));P=Object.fromEntries(["x","ice","Q","warm","w","tint","fire","run","fin","sink"].map(k=>[k,gl.getUniformLocation(P,k)]))}
let ice=0,step=0,order=0,buy=0; // step 5 = the prices, 6 = the order. order 0..1: the mountain has sunk and the card stands on the left; buy 0..1: the form has taken the place of the prices
// place of the card: as the third screen leaves it, then it settles a little nearer and stands
const quad=f=>{const k=ss(f,10,IN-6),[x,y,w]=[.5,.6528,.2531].map((a,i)=>a+(PLACE[i]-a)*k);return tall.matches?box(x+(.5-x)*od(),y+(.30-y)*od(),w+(.44-w)*od()):box(x+(.275-x)*od(),y+(.645-y)*od(),w+(.45-w)*od())};
const od=()=>ss(order,.12,1),box=(x,y,w,h=w/1.5852*16/9)=>{return[x-w/2,y-h/2,x+w/2,y-h/2,x+w/2,y+h/2,x-w/2,y+h/2]};
// matrix from the screen to the card: the way from the unit square to four points, turned back
function onCard(p){const[a,b,c,d,e,f,g,h]=p,X=a-c+e-g,Y=b-d+f-h,u=c-e,v=g-e,w=d-f,z=h-f,D=u*z-v*w,G=(X*z-v*Y)/D,H=(u*Y-X*w)/D,m=[c-a+G*c,g-a+H*g,a,d-b+G*d,h-b+H*h,b,G,H,1];
  return[m[4]*m[8]-m[5]*m[7],m[5]*m[6]-m[3]*m[8],m[3]*m[7]-m[4]*m[6],m[2]*m[7]-m[1]*m[8],m[0]*m[8]-m[2]*m[6],m[1]*m[6]-m[0]*m[7],m[1]*m[5]-m[2]*m[4],m[2]*m[3]-m[0]*m[5],m[0]*m[4]-m[1]*m[3]]}
{const m=onCard(quad(300)),t=(x,y)=>[0,1].map(i=>m[i]*x+m[3+i]*y+m[6+i]),a=t(.65,quad(300)[5]);console.assert(Math.hypot(a[0]-1,a[1]-1)<1e-3,"corner of the card",a)}
// the camera of the film, the same numbers and curves as camera() in fpath.py: place, right, up, back, sideways shift
const CAMS=[[0,90,8.5,15.6,.69],[150,78,13,16.6,.77],[300,66,28,15.6,.27],[450,94,7,17,.5],[600,62,22,17,.78]],HALF=18/52,s5=x=>{x=Math.min(1,Math.max(0,x));return x*x*x*(x*(x*6-15)+10)};
function camera(f){const j=near(f),b=CAMS[j],t=f<STOP[j][0]?(j?(f-STOP[j-1][1])/FLY[j-1]:f/IN):1,a=j?CAMS[j-1]:[-46,104,8.5,15.6,.62],k=j?s5((t-.17)/.83):1-(1-t)**3,w=j?Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.1)/.9)))**2:0;
  let[A,R,Z,H,X]=a.map((v,i)=>v+(b[i]-v)*k);R-=16*w;Z+=5*w;X+=(.67-X)*w;const r=A*Math.PI/180,e=9*w*Math.PI/180,P=[-R*Math.sin(r),-R*Math.cos(r),Z],n=Math.hypot(R,H-Z),F=[-P[0]/n,-P[1]/n,(H-Z)/n],m=Math.hypot(F[0],F[1]),r0=[F[1]/m,-F[0]/m,0],u0=[r0[1]*F[2],-r0[0]*F[2],r0[0]*F[1]-r0[1]*F[0]],c=Math.cos(e),s=Math.sin(e);
  return{P,R:r0.map((v,i)=>v*c+u0[i]*s),U:u0.map((v,i)=>v*c-r0[i]*s),B:F.map(v=>-v),X,h:.5-X}}
// a sheet of words hangs in the space of the mountain, D in front of the camera of its stop; css matrix that shows it from the camera of picture f (at the stop itself: no change); nothing behind the camera and nothing from the back
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function sheet(i,D,f,W){const o=camera(STOP[i][0]),c=camera(f),H=W*9/16,g=2*HALF*D,x=o.R.map(v=>v*g/W),y=o.U.map(v=>-v*g*9/16/H),z=o.P.map((v,n)=>v+(o.h-.5)*g*o.R[n]+.5*g*9/16*o.U[n]-D*o.B[n]-c.P[n]),
  row=v=>{const r=dot(v,c.R),u=dot(v,c.U),b=-dot(v,c.B);return[W*((.5-c.h)*b+r/HALF/2),H*(.5*b-u/HALF/2*16/9),b]},a=row(x),b=row(y),d=row(z),at=a[2]*W/2+b[2]*H/2+d[2];
  return at>D*.12&&(a[0]*b[1]-a[1]*b[0])*d[2]+(a[1]*b[2]-a[2]*b[1])*d[0]+(a[2]*b[0]-a[0]*b[2])*d[1]>0?{m:`matrix3d(${[a[0],a[1],0,a[2],b[0],b[1],0,b[2],0,0,1,0,d[0],d[1],0,d[2]].map(v=>v.toFixed(7)).join()})`,x:(a[0]*W/2+b[0]*H/2+d[0])/at/W-.5}:null}
{const c=camera(STOP[1][0]),t=sheet(2,30,STOP[2][0],1000).x;console.assert(Math.abs(c.P[0]+39)<.01&&Math.abs(c.P[1]-67.55)<.01&&Math.abs(t)<1e-6,"camera",c,t)}
// the light in the ribbons. RIB: middle lines of the two black ribbons, from the drawing of the card. It is measured once into a small picture (see map in the shader)
const RIB=[[[-0.1,0.375],[-0.0739,0.375],[-0.0478,0.375],[-0.0217,0.375],[0.0044,0.375],[0.0305,0.375],[0.0566,0.375],[0.0826,0.375],[0.1087,0.375],[0.1348,0.375],[0.1609,0.375],[0.187,0.375],[0.2131,0.375],[0.2392,0.375],[0.2653,0.375],[0.2914,0.375],[0.3175,0.375],[0.3436,0.375],[0.3697,0.375],[0.3957,0.375],[0.4218,0.3758],[0.4478,0.3793],[0.4735,0.3864],[0.4984,0.3986],[0.5213,0.4181],[0.5401,0.4466],[0.5577,0.4772],[0.5756,0.5074],[0.5937,0.5371],[0.6122,0.5663],[0.6309,0.5952],[0.6498,0.6238],[0.669,0.6518],[0.6816,0.6794],[0.6614,0.7055],[0.6411,0.7316],[0.6209,0.7577],[0.6006,0.7838],[0.5804,0.8099],[0.5601,0.8361],[0.5399,0.8622],[0.5197,0.8883],[0.4994,0.9144],[0.4792,0.9405],[0.4589,0.9666],[0.4387,0.9927],[0.4184,1.0188],[0.3982,1.0449],[0.378,1.071],[0.3577,1.0972]],[[0.44,-0.12],[0.4572,-0.0986],[0.4743,-0.0771],[0.4915,-0.0556],[0.5086,-0.0341],[0.5256,-0.0125],[0.5427,0.0092],[0.5597,0.0309],[0.5768,0.0526],[0.5938,0.0743],[0.6108,0.096],[0.6278,0.1178],[0.6449,0.1395],[0.6619,0.1611],[0.6789,0.1828],[0.696,0.2044],[0.7131,0.226],[0.7302,0.2476],[0.7473,0.2691],[0.7645,0.2906],[0.7816,0.312],[0.7987,0.3336],[0.8157,0.3554],[0.8326,0.3773],[0.8495,0.3994],[0.8662,0.4217],[0.8827,0.4443],[0.8996,0.4662],[0.918,0.4849],[0.9378,0.4994],[0.959,0.508],[0.9807,0.51],[1.0026,0.51],[1.0244,0.51],[1.0463,0.51],[1.0681,0.51],[1.09,0.51],[1.1118,0.51]]],MW=768,MH=484,EDGE=[[.075,.955],[.10,.90]]; // EDGE: where the ribbons enter and leave the card
function measure(){const o=new Uint8Array(MW*MH*3),S=RIB.map(p=>{let l=0;const t=p.slice(1).map((b,i)=>{const a=p[i],x=(b[0]-a[0])*1.586,y=b[1]-a[1],n=Math.hypot(x,y),s={x:a[0]*1.586,y:a[1],u:x/n,v:y/n,n,l};l+=n;return s});return{t,l}});
  for(let y=0,k=0;y<MH;y++)for(let x=0;x<MW;x++,k+=3){const X=(x+.5)/MW*1.586,Y=(y+.5)/MH;let m=9,g=0,w=0;S.forEach((r,q)=>{for(const s of r.t){const h=Math.min(s.n,Math.max(0,(X-s.x)*s.u+(Y-s.y)*s.v)),e=Math.hypot(X-s.x-s.u*h,Y-s.y-s.v*h);if(e<m){m=e;g=Math.min(1,Math.max(0,((s.l+h)/r.l-EDGE[q][0])/(EDGE[q][1]-EDGE[q][0])));w=q}}});
    o[k]=Math.round(255*Math.min(1,m/.085));o[k+1]=Math.round(255*g);o[k+2]=w*255}return o}
let runs=[],idle=6;const LONG=1.8,shine=power=>{runs.push({t:0,power});runs=runs.slice(-3)}; // LONG: seconds of a wave
function glide(dt){runs=runs.filter(r=>(r.t+=dt)<LONG);pass.fill(0);lamps.fill(0);runs.forEach((r,n)=>{const x=Math.min(1,r.t/1.75),h=-.30+1.75*(ss(x,0,1)*.55+x*.45);pass.set([h,r.power],n*2);
  [[0,8],[8,4]].forEach(([a,c])=>{for(let i=0;i<c;i++){const d=h-(i+.5)/c;lamps[a+i]+=r.power*.42*(d<0?Math.exp(-d*d*60):Math.exp(-d*d*25))}})})} // the metal beside the line takes a little of its light
const lamps=new Float32Array(12),pass=new Float32Array(6);let mark=0;
// fifth screen. metal: before, now, how far the change has run over the card. The name is drawn on a small canvas; a new letter is hot and cools down
const GLOW=[[1,.50,.12],[.42,.66,1],[1,.42,.08]],metal=[0,0,1],form=$(".order"),prices=$(".prices"),ink=document.createElement("canvas"),I=ink.getContext("2d");ink.width=1024;ink.height=150;let letters=[],drawn="";
form.onsubmit=e=>{e.preventDefault();const n=form.name_,m=form.mail,bad=[[n,n.value.trim().length<2?"Write your name first":""],[m,/^\S+@\S+\.\S+$/.test(m.value.trim())?"":"Check the email"]];bad.forEach(([f,t])=>{f.setAttribute("aria-invalid",!!t);$("#e_"+f.name).textContent=t});const f=bad.find(b=>b[1]);if(f)return f[0].focus();
  $("#o_name").textContent=shown();$("#o_metal").textContent=form.metal.value;$("#o_day").textContent=new Date(Date.now()+5*864e5).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});$("#o_no").textContent="OB "+Math.random().toString(16).slice(2,6).toUpperCase()+" "+Math.random().toString(16).slice(2,6).toUpperCase();form.classList.add("sent");$(".sent_ h3").focus();shine(1)}; // nothing is sent anywhere: the shop behind it does not exist
form.onreset=()=>{form.classList.remove("sent");setTimeout(()=>{form.name_.dispatchEvent(new Event("input"));form.querySelector("[name=metal]").dispatchEvent(new Event("change",{bubbles:true}));form.name_.focus()})};
const shown=()=>form.name_.value.trim().toUpperCase()||"CARDHOLDER NAME";
form.name_.oninput=()=>{const v=form.name_.value,c=v.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ '.-]/g,"");if(c!==v)form.name_.value=c;$("#e_name_").textContent=c!==v?"Latin letters, as in your passport":"";form.name_.setAttribute("aria-invalid",c!==v);
  const t=shown(),now=performance.now();letters=[...t].map((ch,i)=>letters[i]&&letters[i].ch===ch?letters[i]:{ch,t:now})};
form.mail.oninput=()=>{form.mail.setAttribute("aria-invalid",false);$("#e_mail").textContent=""};
form.addEventListener("change",e=>{if(e.target.name!=="metal")return;const i=[...form.querySelectorAll("[name=metal]")].findIndex(r=>r.checked);if(i<0||i===metal[1])return;metal[0]=metal[1];metal[1]=i;metal[2]=still?1:0;shine(1);idle=6});
letters=[..."CARDHOLDER NAME"].map(ch=>({ch,t:-1e5}));document.fonts.load("600 88px Manrope").then(()=>drawn="");
function plate(){const now=performance.now(),age=letters.map(l=>still?9:(now-l.t)/1000),key=letters.map((l,i)=>l.ch+(age[i]<1.7?now:"")).join("");if(key===drawn)return false;drawn=key;
  I.globalCompositeOperation="source-over";I.fillStyle="#000";I.fillRect(0,0,1024,150);I.font="600 68px Manrope,sans-serif";I.textBaseline="alphabetic";let w=letters.reduce((s,l)=>s+I.measureText(l.ch).width+7,0),k=Math.min(1,980/w),x=22;I.save();I.scale(k,1);I.globalCompositeOperation="lighter";
  letters.forEach((l,i)=>{const h=Math.max(0,1-age[i]/1.7),a=Math.min(1,age[i]/.12);if(h>0){I.filter="blur(9px)";I.fillStyle=`rgb(0,0,${Math.round(230*h)})`;I.fillText(l.ch,x,100);I.filter="none"}I.fillStyle=`rgb(${Math.round(255*a)},${Math.round(255*a)},${Math.round(255*h**.7)})`;I.fillText(l.ch,x,100);x+=I.measureText(l.ch).width+7});I.restore();return true}

const tape=()=>{const v=document.createElement("video");v.muted=v.playsInline=true;v.preload="auto";const seen=(t,m)=>{v.seen=m.mediaTime;v.requestVideoFrameCallback(seen)};if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(seen);return v};
let now=tape(),old=tape(),ready=false,on=false,goal=0,mix=1,span=.35,cueing=false,end=0,raf=0,t0=0,q=[0,0,0,0,0],build=[-75,-75,-75,-75,-75];const frame=()=>now.currentTime*FPS;
// go on from another place of the film: the spare tape is wound there, then the two melt into each other
function cue(f,s){if(cueing)return;cueing=true;span=s;old.onseeked=()=>{old.onseeked=null;end=STOP[near(frame())][1];[now,old]=[old,now];cueing=false;mix=0;if(!still)now.play().catch(()=>{})};old.currentTime=(f+.5)/FPS}
function draw(){for(const[i,v]of[[0,old],[1,now]]){if(!i&&mix>=1)continue;if(v.readyState<2)continue;gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,v)}const F=(now.seen??now.currentTime)*FPS+.01,at=near(F); // the picture that is really on the screen, the clock of the tape runs ahead of it
  const X=camera(F).X,[tr,tg,tb]=TINT[at],m=F>=STOP[at][0]||!at?1:ss(F,STOP[at][0]-62,STOP[at][0]-52),p=TINT[Math.max(0,at-1)];
  gl.uniformMatrix3fv(P.Q,false,onCard(quad(F)));gl.uniform1f(P.ice,ice);gl.uniform1f(P.warm,1-ss(F,4,46));gl.uniform2f(P.fire,.45*ss(X,.62,.3)*ss(F,14,60),.5*ss(X,.32,.66)*ss(F,14,60));
  gl.uniform3f(P.tint,p[0]+(tr-p[0])*m,p[1]+(tg-p[1])*m,p[2]+(tb-p[2])*m);gl.uniform3fv(P.w,lamps);gl.uniform2fv(P.run,pass);const O=ss(order,.05,.8);gl.uniform1f(P.sink,O);gl.uniform4f(P.fin,metal[0],metal[1],metal[2],order);if(plate()){gl.activeTexture(gl.TEXTURE6);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,ink)}if(order>0){const c=GLOW[metal[1]],k=O;gl.uniform3f(P.tint,tr+(c[0]-tr)*k,tg+(c[1]-tg)*k,tb+(c[2]-tb)*k)}
  
  gl.uniform1f(P.x,mix);gl.drawArrays(gl.TRIANGLES,0,3)}
function paint(f,dt){
  const j=near(f);
  // build: pictures left until everything of a stop stands (0 = ready). In flight it is the film that counts; after a jump the clock does
  const line=(x,a,l)=>Math.min(1,Math.max(0,(x-a)/l));
  const W=film.offsetWidth;
  KINDS.forEach((k,i)=>{const[a,b]=STOP[i],fly=i===j&&f<a,stay=i===j&&!fly,gone=i===j-1;
    build[i]=fly?f-a:stay?(still?0:Math.min(0,build[i]+dt*50)):gone?0:-75;
    const x=build[i],ln=e=>line(x,-40+e*34,34);
    for(const[e,D]of[[big[i],DEEP[0]],[small[i],DEEP[1]]]){
      const s=stay?{m:"none",x:0}:fly||gone?sheet(i,D,f,W):null,t=tall.matches,o=s?(1-ss(Math.abs(s.x),t?.5:1.05,t?.8:1.35))*(i?1:ss(f,54,64)):0; // out at the sides of the picture; the first words wait until the phone is gone
      e.style.opacity=stay?1:o;e.classList.toggle("see",stay||o>0);if(s)e.style.transform=t&&!stay?`translateX(${(s.x*220).toFixed(2)}vw)`:s.m}
    big[i].querySelectorAll(".w").forEach((e,n,l)=>e.style.setProperty("--p",l.length>1?line(x,-40+n*20,20):line(x,-40,38))); // the word takes fire along with the pass of the light
    [...small[i].children].forEach((e,n)=>{const c=-40+n*8,L=Math.min(20,-c),r=ss(x,c,c+L);e.style.setProperty("--r",r);if(e.matches(".w"))e.style.setProperty("--p",line(x,c,L));else if(e.matches(".k"))e.style.setProperty("--q",line(x,c+4,-c-4))});
    q[i]=i===1?line(x,-24,24):i===3?line(x,-26,26):0});
  { // the words of Human go, those of the order come, by the clock
    const go=step>4&&j===4&&f>=STOP[4][0]&&(still||build[4]>=0);if(go&&order===0&&!still){shine(1);idle=6}order=still?+(step>4):Math.min(1,Math.max(0,order+dt*(go?1/2.1:-1/.9)));metal[2]=Math.min(1,metal[2]+dt/1.3);
    if(order>0&&j===4){const o=1-ss(order,0,.28);for(const e of[big[4],small[4]]){e.style.opacity=o;e.classList.toggle("see",o>0);e.style.transform=`translateY(${(-(1-o)*3).toFixed(2)}vh)`}}
    const act=step===6&&order===1;if(act&&buy===0&&!still){shine(1);idle=6}buy=still?+(step===6):Math.min(1,Math.max(0,buy+dt*(act?1/1.5:-1/.7)));
    const head=(q,u,x)=>{const w=root.querySelector(q);w.style.opacity=u;w.classList.toggle("see",u>0);w.querySelectorAll(".w").forEach((e,n)=>e.style.setProperty("--p",line(x,n*.35,.65)))};
    head(".t.pr",ss(order,.5,.62)*(1-ss(buy,0,.25)),line(order,.52,.42));head(".t.or",ss(buy,.2,.35),line(buy,.25,.7));
    prices.style.opacity=1-ss(buy,0,.25);prices.classList.toggle("see",order>.55&&buy<.25);prices.style.setProperty("--g",line(order,.55,.45));
    form.style.opacity=ss(buy,.3,.7);form.classList.toggle("see",buy>.3);[...form.querySelectorAll(".row")].forEach((e,n)=>e.style.translate="0 "+(26*(1-ss(buy,.3+n*.08,.7+n*.08))).toFixed(1)+"px")}
  // passes of light: one with every arrival, in between quiet ones, one after another
  if(!still){const c=f>STOP[j][0]-44?j+1:mark;if(c!==mark){mark=c;shine(1);idle=6}if((idle-=dt)<0){idle=6;shine(.8)}glide(dt)}
  // the words pass behind the card: the small ones are cut out where it stands
  const over=tall.matches?0:quad(f);front.style.clipPath=over?"polygon(evenodd,-300% -300%,400% -300%,400% 400%,-300% 400%,-300% -300%,"+[0,1,2,3,0].map(n=>over[n*2]*100+"% "+over[n*2+1]*100+"%").join()+",-300% -300%)":"";
  root.querySelector("#cold").textContent=(.3*q[1]).toFixed(1)+" s";root.querySelector("#match").textContent=Math.round(100*q[3])+"%";
  if(small[0].classList.contains("see")){const T=performance.now()/1000;let d="";for(let x=0;x<=300;x+=2){const u=x*.21+T*(still?0:9),e=.35+.65*Math.abs(Math.sin(u*.13)*Math.sin(u*.071+1));d+=(x?"L":"M")+x+" "+(20+19*e*Math.sin(u*2.3)*Math.sin(u*.91+Math.sin(u*.37)*2)).toFixed(1)}$("#quake").setAttribute("d",d)}
  const J=step>4&&order>.4?buy>.3?6:5:j;steps.forEach((b,i)=>{b.className=i<J?"past":"";i===J?b.setAttribute("aria-current","step"):b.removeAttribute("aria-current")});
  film.style.setProperty("--x",.5)}
function run(t){raf=0;const dt=Math.min(.05,(t-t0)/1000);t0=t;if(!on)return;
  if(mix<1)mix=old.currentTime*FPS>end-2?1:Math.min(1,mix+dt/span); // on a slow machine the old tape may run out of its loop: then no melting, else the card of the next flight shines through
  if(mix>=1&&!old.paused)old.pause();
  const f=frame(),j=near(f),[a,b]=STOP[j];
  if(cueing&&goal===j&&f>b-4&&!now.paused)now.pause(); // a slow machine: wait at the end of the loop for the other tape
  if(still){if(j!==goal||f<a)cue(STOP[goal][0],.3)}
  else if(mix>=1&&!cueing){
    if(goal<j)cue(STOP[goal][0],.5);
    else if(f>=a){if(goal===j){if(f>b-27)cue(a,.6)}else if(goal>j+1)cue(STOP[goal][0],.5);else cue(b,.18)} // stay: round again; go on: from any moment of the loop into the flight
    const r=goal>j?1.8:1;if(now.playbackRate!==r)now.playbackRate=r;if(now.paused&&!cueing)now.play().catch(()=>{})}
  {const F=frame(),here=F>=STOP[1][0]&&F<STOP[1][1];ice=still?+here:here?Math.min(1,ice+dt/4.5):F<STOP[1][0]||F>STOP[1][1]+50?0:Math.max(0,ice-dt/.8)} // grows for four seconds and a half, melts on the way
  paint(frame(),dt);draw();lift(still?1:(x=>x*x*x*(x*(x*6-15)+10))(Math.min(1,f/RISE))); // the phone goes up as the mountain comes (same curve in fly_comp.py)
  raf=requestAnimationFrame(run)}
const enter=()=>{on=true;root.classList.add("live");now.currentTime=goal?(STOP[goal][0]+.5)/FPS:0;t0=performance.now();if(!raf)raf=requestAnimationFrame(run)};
const leave=()=>{on=false;now.pause();old.pause();mix=1;runs=[];idle=6;mark=0;root.classList.remove("live");lift(-1);order=buy=0;form.classList.remove("see");prices.classList.remove("see");[...big,...small,...root.querySelectorAll(".t.or,.t.pr")].forEach(e=>e.classList.remove("see"))};
function onScroll(){const r=root.getBoundingClientRect();step=stepAt(Math.min(1,Math.max(0,-r.top/(r.height-innerHeight))));goal=Math.min(4,step);
  $(".steps").style.visibility=r.top<=0?"":"hidden";
  if(!ready)return;
  if(r.top>0){if(on)leave();return}
  if(r.bottom<0){now.pause();on&&(on=false);return}
  if(!on){if(root.classList.contains("live")){on=true;t0=performance.now();if(!raf)raf=requestAnimationFrame(run)}else if(ended()||document.querySelector('#how').getBoundingClientRect().bottom<=0)enter();else setTimeout(onScroll,120)}}
addEventListener("scroll",onScroll,{passive:true});addEventListener("resize",onScroll);onScroll();
steps.forEach((b,i)=>b.onclick=()=>scrollTo({top:scrollY+root.getBoundingClientRect().top+(i/6.55+.04)*(root.offsetHeight-innerHeight)}));
let dead=false;window.volcReady=()=>ready||dead;window.volcBusy=()=>{if(dead)return false;const f=frame(),j=near(f);if(step>4)return order<1||(step===6?buy<1:buy>0);return!on||cueing||j!==goal||f<STOP[j][0]||j===1&&ice<.5}; // for steps.js: the flight, the building of the words and most of the ice are waited for
const plain=e=>{dead=true;console.warn("volcano film",e);ready=false;const go=()=>{const r=root.getBoundingClientRect();if(r.top<=0){lift(1);order=+(step>4);buy=+(step===6);build.fill(0);paint(STOP[goal][0]+1,1)}else{lift(-1);[...big,...small].forEach(x=>x.classList.remove("see"))}};addEventListener("scroll",go,{passive:true});go()}; // no film: words and details without the mountain
const name="video/fly4_web_"+(innerWidth<821?720:innerWidth*devicePixelRatio>2000?1440:1080)+".mp4",disk=()=>new Promise((ok,no)=>{const e=document.createElement("script");e.src="video/fly4_film.js";e.onload=()=>ok(FLY_FILM);e.onerror=no;document.head.append(e)});
const load=async()=>{const file=location.protocol==="file:",r=await fetch(file?"data:video/mp4;base64,"+await disk():name);if(!r.ok)throw r.status;const url=URL.createObjectURL(await pull(r,"fly4"));
  await Promise.all([now,old].map(v=>new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=()=>no(v.error);v.src=url})));c.width=now.videoWidth;c.height=now.videoHeight/2;gl.viewport(0,0,c.width,c.height);const js=n=>new Promise((ok,no)=>{const e=document.createElement("script");e.src=n;e.onload=ok;e.onerror=no;document.head.append(e)});await Promise.all([js("video/ice.js"),js("video/still.js"),js("video/metals.js")]);for(const[n,src]of[[2,ICE],[3,STILL.card],[4,STILL.light],[7,METALS]]){const im=new Image;im.src=src;await im.decode();gl.activeTexture(gl.TEXTURE0+n);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im)}gl.activeTexture(gl.TEXTURE5);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,MW,MH,0,gl.RGB,gl.UNSIGNED_BYTE,measure());ready=true;onScroll()};
if(gl){let o,w;const go=()=>{o.disconnect();clearInterval(w);load().catch(plain)};o=new IntersectionObserver(e=>{if(e[0].isIntersecting)go()},{rootMargin:"100% 0px"});o.observe(root);w=setInterval(()=>{if(got.flow10===1)go()},200)}else plain("no webgl")}
