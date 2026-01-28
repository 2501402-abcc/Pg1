const ctx = document.getElementById("studyChart").getContext("2d");

let chart = new Chart(ctx,{
  type:"pie",
  data:{labels:[], datasets:[{data:[], backgroundColor:[]}]},
  options:{
    responsive:true,
    animation:{ duration:500, easing:'easeInOutCubic' },
    plugins:{
      legend:{ position:'right', labels:{boxWidth:20, padding:15, font:{size:14}}},
      tooltip:{ callbacks:{ label: c => `${c.label}: ${c.raw} 分` }}
    }
  }
});

function updateChart(){
  const savedData = localStorage.getItem("studyData");
  if(!savedData) return;

  const data = JSON.parse(savedData);
  chart.data.labels = data.subjects || [];
  chart.data.datasets[0].data = (data.times || []).map(s => (s/60).toFixed(1));
  chart.data.datasets[0].backgroundColor = data.colors || [];
  chart.update();

  const total = (data.times || []).reduce((a,b)=>a+b,0)/60;
  const totalTimeEl = document.getElementById("totalTime");
  totalTimeEl.textContent = `合計学習時間：${total.toFixed(1)} 分`;
  totalTimeEl.style.color = total>=450?"#e53935":total>=400?"#fbc02d":"#4caf50";
}

/* 0.5秒ごとに更新 */
setInterval(updateChart,500);

/* 初回描画 */
updateChart();
