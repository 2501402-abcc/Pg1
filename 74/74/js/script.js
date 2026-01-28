/* DOM */
const subjectInput = document.getElementById("subject");
const timeInput = document.getElementById("time");
const addBtn = document.getElementById("addBtn");
const studyList = document.getElementById("studyList");
const totalTimeDisplay = document.getElementById("totalTime");

const timerDisplay = document.getElementById("timerDisplay");
const startBtn = document.getElementById("startTimer");
const stopBtn = document.getElementById("stopTimer");
const timerSubject = document.getElementById("timerSubject");

/* データ */
let subjects=[], times=[], colors=[], timestamps=[], totalTime=0;

/* localStorage読み込み */
const savedData = localStorage.getItem("studyData");
if(savedData){
  const data = JSON.parse(savedData);
  subjects = data.subjects || [];
  times = data.times || [];
  colors = data.colors || [];
  timestamps = data.timestamps || [];
  totalTime = data.totalTime || 0;
}

/* 一覧表示 */
function renderList(){
  studyList.innerHTML="";
  subjects.forEach((s,i)=>{
    const li=document.createElement("li");
    li.textContent=`${s}：${(times[i]/60).toFixed(1)} 分${timestamps[i]? ` (${timestamps[i]})` : ''}`;
    const delBtn=document.createElement("button");
    delBtn.textContent="削除";
    delBtn.onclick=()=>deleteStudy(i);
    li.appendChild(delBtn);
    studyList.appendChild(li);
  });

  totalTime = times.reduce((a,b)=>a+b,0)/60;
  totalTimeDisplay.textContent=`合計学習時間：${totalTime.toFixed(1)} 分`;
  totalTimeDisplay.style.color=totalTime>=450?"#e53935":totalTime>=400?"#fbc02d":"#4caf50";
}

/* データ追加（手動） */
addBtn.onclick=()=>{
  const subject = subjectInput.value.trim();
  const time = Number(timeInput.value)*60; // 秒単位
  if(!subject){alert("学習内容を入力してください"); return;}
  if(time<=0 || isNaN(time)){alert("1分以上入力してください"); return;}
  if(time>500*60){alert("1科目最大500分まで"); return;}

  const now=new Date();
  const currentTime=`${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  const index=subjects.indexOf(subject);

  if(index!==-1){times[index]+=time; timestamps[index]=currentTime;}
  else{
    subjects.push(subject); times.push(time); timestamps.push(currentTime);
    colors.push(`rgba(${Math.floor(Math.random()*256)},${Math.floor(Math.random()*256)},${Math.floor(Math.random()*256)},0.7)`);
  }

  saveData(); renderList();
  subjectInput.value=""; timeInput.value="";
}

/* 削除 */
function deleteStudy(i){subjects.splice(i,1); times.splice(i,1); colors.splice(i,1); timestamps.splice(i,1); saveData(); renderList();}

/* localStorage保存 */
function saveData(){localStorage.setItem("studyData",JSON.stringify({subjects,times,colors,timestamps,totalTime}));}

/* タイマー */
let timer=null, timerSeconds=0;
function formatTime(sec){return `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;}

startBtn.onclick=()=>{
  if(!timerSubject.value){alert("科目を選択してください"); return;}
  startBtn.disabled=true; stopBtn.disabled=false;

  timer = setInterval(()=>{
    timerSeconds++;
    timerDisplay.textContent=formatTime(timerSeconds);

    const index = subjects.indexOf(timerSubject.value);
    if(index!==-1){
      times[index] = timerSeconds;
      timestamps[index] = `${String(new Date().getHours()).padStart(2,'0')}:${String(new Date().getMinutes()).padStart(2,'0')}`;
    }else{
      subjects.push(timerSubject.value);
      times.push(timerSeconds);
      timestamps.push(`${String(new Date().getHours()).padStart(2,'0')}:${String(new Date().getMinutes()).padStart(2,'0')}`);
      colors.push(`rgba(${Math.floor(Math.random()*256)},${Math.floor(Math.random()*256)},${Math.floor(Math.random()*256)},0.7)`);
    }
    saveData(); renderList();
  },1000);
};

stopBtn.onclick=()=>{
  clearInterval(timer); startBtn.disabled=false; stopBtn.disabled=true;
  if(timerSeconds<60){alert("1分未満は記録できません"); timerSeconds=0; timerDisplay.textContent="00:00"; return;}
  timerSeconds=0; timerDisplay.textContent="00:00"; timerSubject.value="";
  saveData(); renderList();
};

/* 初回描画 */
renderList();
