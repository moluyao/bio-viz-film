import {STORY as E} from './story-thylakoid-en.js'
const rows=[
['纸层析','绿叶里藏着几种颜色？','用无水乙醇提取绿叶中的色素。不同色素随层析液移动的速度不同，逐渐分成四条色带。',null,[],[]],
['叶绿体','光合作用在哪里进行？','绿叶细胞里的叶绿体能捕获光能，利用二氧化碳和水制造有机物，并释放氧气。',['granum','基粒','叶绿体内部','由类囊体堆叠而成'],[],['envelope','thyl','starch']],
['基粒','扁囊叠成基粒','这些扁囊叫类囊体，叠在一起形成基粒。众多类囊体为光反应提供了大面积的膜。',['stack','类囊体','基粒局部','扁平的膜囊'],[0],['thyl','rubisco']],
['类囊体膜','放大看，色素藏在哪里？','叶绿素和类胡萝卜素与蛋白质结合，组成捕获光能的结构。光反应就在这层膜上进行。',['psii','光系统Ⅱ','捕光结构','含有色素和蛋白质'],[0],['psii','psi','atp']],
['光反应','色素吸收光能','色素吸收光能，把能量传到反应中心。这里的叶绿素受到激发，电子转移给其他分子。',['psii','反应中心','光系统Ⅱ','亮点示意能量传递'],[0],['photon','chl','car']],
['光反应','释放的氧气来自水','水在光系统Ⅱ中分解，补充失去的电子，同时产生氧气和氢离子。',['oec','水分解部位','光系统Ⅱ','2H₂O → O₂ + 4H⁺ + 4e⁻'],[0,1],['water','o2','proton','electron']],
['光反应','电子最终交给谁？','电子沿膜上的蛋白质传递，在光系统Ⅰ再次获得光能。最终，NADP⁺ 接受电子和氢离子，形成 NADPH。',['e','电子','追踪一条路径','黄色亮点显示传递方向'],[0,2],['b6f','psi','electron','nadph']],
['光反应','氢离子回流，合成 ATP','氢离子从扁囊内经 ATP 合成酶流回囊外的叶绿体基质，推动 ADP 和无机磷酸合成 ATP。',['atp','ATP 合成酶','类囊体膜','旋转部分用粉色标出'],[0,2],['proton','rotor','atpMol']],
['暗反应','不直接用光，怎样固定碳？','叶绿体基质中的 Rubisco 酶催化一个 CO₂ 与一个五碳化合物结合，随后生成两个三碳化合物。',null,[3],[]],
['暗反应','从三碳化合物到糖','ATP 供能，NADPH 提供还原力。三碳化合物被还原后，一部分产物用于合成糖，其余用于再生五碳化合物。',null,[2,3],[]]]
const T=Object.fromEntries(Object.entries(E.T).map(([k,v])=>[k,Array.isArray(v)?v.map(x=>x+8):v+8]))
T.ph1=[27.7,28.4];T.exc=[28.4,30.7];T.water=[32.7,33.6];T.eRC=[33.6,34.1];
export const STORY={...E,scene:'photo',fogRel:0.13,id:'photo-zh',layout:'photo',T,cut:{...E.cut,from:480,t0:0,t1:5},series:'人教版 · 生物学 必修1',chapter:'第5章 第4节',title:'光合作用与能量转化',sub:'光能如何转化为糖中的化学能？',footnote:'结构伪彩 · 比例与时间经调整 · 色带、粒子和碳循环为示意',sources:'',
pointsTitle:'光合作用',points:['类囊体膜吸收光能','水分解释放氧气','光反应储存能量','基质中固定 CO₂'],kpCols:2,funcsTitle:'能量转化',funcs:['光能','ATP 和 NADPH 中的化学能','有机物中的化学能'],fnExclusive:true,
legend:{envelope:'叶绿体被膜',thyl:'类囊体',starch:'淀粉粒',rubisco:'固定 CO₂ 的酶',psii:'光系统Ⅱ',psi:'光系统Ⅰ',atp:'ATP 合成酶',photon:'光',chl:'叶绿素',car:'类胡萝卜素',water:'水',o2:'氧气',proton:'氢离子',electron:'电子',b6f:'电子传递蛋白',nadph:'NADPH',rotor:'转子',atpMol:'ATP'},
steps:rows.map(([chip,title,text,c,kp,legend],i)=>({...E.steps[Math.max(0,Math.min(i-1,7))],...(i===3?{tB:"psii",offB:[0,-18,145]}:{}),...(!i?{dur:8,offA:[0,-8000,15000],offB:[0,-9000,16000]}:i===9?{dur:8,offA:[0,-60,190],offB:[0,-40,125]}:{}),nm:i===0||i>=8?-1:1,chip,title,text:[text],call:c&&{a:c[0],t:c[1],s:c[2],b:[c[3]]},kp,legend,fn:i<6?[0]:i<9?[1]:[2]}))}

