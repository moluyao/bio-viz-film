import * as L from './lesson.js'
export const {meta,mount}=L
export const css=L.css+' .Ls-hd,.Ls-title,.Ls-sub,.Ls-prog,.Ls-sc{left:calc(120*var(--u))!important;max-width:calc(840*var(--u))} .Ls-card{padding-inline:calc(75*var(--u))}.Ls-st b{font-size:calc(41*var(--u))}.Ls-kp span,.Ls-fn span{font-size:calc(22*var(--u));color:#667581}.Ls-q{font-size:calc(30*var(--u))}.Ls-h{color:#657380}.Ls-leg,.Ls-no{right:calc(120*var(--u))!important}'
export const html=L.html+'<div id="lab" class="Ls" style="top:calc(878*var(--u));left:12%;width:76%;border-radius:calc(32*var(--u));background:#fffefaef;box-shadow:0 10px 40px #1233;text-align:center;font-weight:bold;font-size:calc(36*var(--u));line-height:1.65"></div>'
export function update(t,i,ctx){
 L.update(t,i,ctx)
 let d=document.querySelector('#lab'),v=Math.min(1,(t+.2)/4.7)
 d.style.display=i===0||i>=8?'block':'none'
 d.style.opacity=i===0?Math.min(1,(8-t)*2):Math.min(1,ctx.steps[i].t1-t,(t-ctx.steps[i].t0)*2)
 if(!i)d.innerHTML='<svg viewBox="0 0 820 310" style="display:block"><text x="45" y="90">滤纸条</text><text x="50" y="215" fill="#098778">↑ 展开</text><rect x="195" y="15" width="205" height="280" fill="#f3efdc"/><path d="M190 267H410" stroke="#999" stroke-dasharray="6 6"/>'+['胡萝卜素　橙黄','叶黄素　　黄色','叶绿素 a　 蓝绿','叶绿素 b　 黄绿'].map((n,k)=>'<rect x="210" width="175" height="'+[14,20,30,23][k]+'" rx="7" fill="'+['#ff9713','#f4d509','#008d78','#92bc25'][k]+'" y="'+(253-v*(220-58*k))+'"/><text x="465" y="'+(60+58*k)+'" opacity="'+Math.min(1,v*3+.65)+'">'+n+'</text>').join('')+'</svg>'
 if(i>=8){let a=t-ctx.steps[i].t0;d.innerHTML='<div style="padding:0.55em"><span style="color:#008678">叶绿体基质 · 卡尔文循环</span><br>'+(i===8?'CO₂ ＋ C₅ <span style="opacity:'+Math.min(1,a/2)+'">→ 两个 C₃</span><br>碳数　1 ＋ 5 ＝ 2 × 3':'ATP 供能，NADPH 提供电子和氢<br>↓ 三碳化合物被还原<br><span style="opacity:'+Math.min(1,a/3)+'">部分产物合成糖　其余再生 C₅ ↺</span>')+'</div>'}
}
