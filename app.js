const $=id=>document.getElementById(id);
const tiers=[
 {name:"BRONZE",min:0,max:1499,cls:"bronze"},{name:"SILVER",min:1500,max:2999,cls:"silver"},
 {name:"GOLD",min:3000,max:4499,cls:"gold"},{name:"PLATINUM",min:4500,max:5999,cls:"platinum"},
 {name:"DIAMOND",min:6000,max:8999,cls:"diamond"},{name:"MASTER",min:9000,max:11999,cls:"master"},
 {name:"GRAND MASTER",min:12000,max:14999,cls:"grandmaster"},{name:"PREDATOR",min:15000,max:17999,cls:"predator"},
 {name:"GRAND PREDATOR",min:18000,max:20999,cls:"grandpredator"},{name:"CHAMPION",min:21000,max:23999,cls:"champion"},
 {name:"GRAND CHAMPION",min:24000,max:Infinity,cls:"grandchampion"}
];
let data=JSON.parse(localStorage.getItem("mn-data")||'{"points":0,"wins":0,"losses":0,"streak":0,"bestStreak":0}');
let state={mode:"rank",player:0,cpu:0,question:0,correct:0,locked:false,practiceTotal:10,lastMode:"rank"};
function save(){localStorage.setItem("mn-data",JSON.stringify(data));renderHome()}
function tier(){return [...tiers].reverse().find(t=>data.points>=t.min)||tiers[0]}
function grade(){let t=tier();if(t.name==="GRAND CHAMPION")return "";let p=(data.points-t.min)/(t.max-t.min+1);return p<1/3?"C":p<2/3?"B":"A"}
function renderHome(){
 const t=tier(),g=grade();$("rankName").innerHTML=`${t.name} ${g?`<small>${g}</small>`:""}`;
 $("points").textContent=data.points.toLocaleString();$("homeEmblem").className=`rank-emblem ${t.cls}`;
 let next=t.max===Infinity?data.points:t.max+1;
 $("rankProgress").style.width=t.max===Infinity?"100%":`${Math.min(100,(data.points-t.min)/(next-t.min)*100)}%`;
 $("progressFrom").textContent=`${t.min.toLocaleString()} PT`;$("progressTo").textContent=t.max===Infinity?"MAX RANK":`${next.toLocaleString()} PT`;
 $("wins").textContent=data.wins;$("losses").textContent=data.losses;
 $("winRate").textContent=data.wins+data.losses?`${Math.round(data.wins/(data.wins+data.losses)*100)}%`:"—";
 $("bestStreak").textContent=data.bestStreak;
 $("rankChips").innerHTML=tiers.map(x=>`<span class="rank-chip ${x.name===t.name?"current":""}">${x.name}</span>`).join("");
}
function show(id){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));$(id).classList.add("active")}
function makeQuestion(){
 const max=state.mode==="practice"?20:30;
 let a=Math.floor(Math.random()*max)+2,b=Math.floor(Math.random()*max)+2,ops=["+","−","×","÷"],op=ops[Math.floor(Math.random()*4)],ans;
 if(op==="+")ans=a+b;if(op==="−"){if(a<b)[a,b]=[b,a];ans=a-b}
 if(op==="×")ans=a*b;if(op==="÷"){ans=a;b=Math.floor(Math.random()*12)+2;a=ans*b}
 const choices=new Set([ans]);while(choices.size<4){let v=ans+Math.floor(Math.random()*17)-8;if(v>=0)choices.add(v)}
 state.answer=ans;state.locked=false;
 $("question").innerHTML=`${a} ${op} ${b} <i>= ?</i>`;
 $("questionCount").textContent=`QUESTION ${String(state.question+1).padStart(2,"0")}`;
 $("answers").innerHTML=[...choices].sort(()=>Math.random()-.5).map(v=>`<button class="answer-btn" data-answer="${v}">${v}</button>`).join("");
 document.querySelectorAll(".answer-btn").forEach(btn=>btn.addEventListener("click",()=>choose(Number(btn.dataset.answer),btn)));
 $("feedback").textContent="";
}
function start(mode){
 state={...state,mode,player:0,cpu:0,question:0,correct:0,locked:false,lastMode:mode};
 $("gameMode").textContent=mode==="rank"?"RANK MATCH":"PRACTICE MODE";
 $("matchScore").style.display=mode==="rank"?"flex":"none";
 $("gameHint").textContent=mode==="rank"?"先に10問正解したプレイヤーが勝利。":"全10問に挑戦しよう。";
 show("gameView");makeQuestion();
}
function choose(value,btn){
 if(state.locked)return;state.locked=true;
 const ok=value===state.answer;state.question++;
 if(ok){state.player++;state.correct++}
 document.querySelectorAll(".answer-btn").forEach(b=>{b.disabled=true;if(Number(b.dataset.answer)===state.answer)b.style.borderColor="#61dfb4"});
 $("feedback").textContent=ok?"CORRECT!":"INCORRECT — NEXT QUESTION";
 $("feedback").style.color=ok?"#70e0bb":"#ff9188";
 if(state.mode==="rank"){
   // CPU difficulty is deliberately modest and varies slightly.
   if(Math.random()<(data.points>9000?.67:.53))state.cpu++;
   $("playerScore").textContent=state.player;$("cpuScore").textContent=state.cpu;
   if(state.player>=10||state.cpu>=10){setTimeout(()=>finish(state.player>=10),650);return}
 }else if(state.question>=state.practiceTotal){setTimeout(()=>finish(true),650);return}
 setTimeout(()=>makeQuestion(),650);
}
function finish(won){
 let change=state.mode==="rank"?(won?25:-15):0;
 if(state.mode==="rank"){if(won){data.wins++;data.streak++;data.bestStreak=Math.max(data.bestStreak,data.streak)}else{data.losses++;data.streak=0}data.points=Math.max(0,data.points+change);save()}
 $("resultTitle").textContent=state.mode==="practice"?"PRACTICE CLEAR":won?"VICTORY":"DEFEAT";
 $("resultTitle").className=`result-title ${won?"":"defeat"}`;
 $("resultDescription").textContent=state.mode==="practice"?"10問チャレンジ終了。おつかれさま！":won?"見事な勝利！次のランクを目指そう。":"今回は惜敗。次の試合で巻き返そう。";
 $("resultPlayer").textContent=state.player;$("resultCpu").textContent=state.cpu;
 $("ratingChange").textContent=state.mode==="practice"?"RANK POINTS —":`${change>0?"+":""}${change} RATING POINTS`;
 show("resultView");
}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1900)}
$("rankStart").onclick=$("quickRanks").onclick=()=>start("rank");
$("practiceStart").onclick=$("quickPractice").onclick=()=>start("practice");
$("backHome").onclick=()=>show("homeView");
$("quitGame").onclick=()=>{if(confirm("ロビーに戻りますか？ランクマッチ中の場合は敗北扱いになります。")){if(state.mode==="rank"){data.losses++;data.streak=0;save()}show("homeView")}};
$("resultHome").onclick=()=>show("homeView");
$("rematch").onclick=()=>start(state.lastMode);
$("soundToggle").onclick=()=>toast("効果音は今後のアップデートで追加予定です");
renderHome();