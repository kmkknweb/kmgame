/* BaZi prototype: civil birth time converted to UTC+8 for solar-term boundaries.
 * Day/hour pillars use local civil time, not apparent solar time. */
(function(root){
'use strict';
const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
const elements=['ไม้','ไฟ','ดิน','ทอง','น้ำ'],branchElements=[4,2,0,0,2,1,1,2,3,3,2,4];
function pillar(gz){const s=stems.indexOf(gz[0]),b=branches.indexOf(gz[1]);if(s<0||b<0)throw Error('Invalid pillar');return {gz,stem:gz[0],branch:gz[1],stemElement:elements[Math.floor(s/2)],branchElement:elements[branchElements[b]],polarity:s%2?'หยิน':'หยาง'};}
const hidden=['癸','己癸辛','甲丙戊','乙','戊乙癸','丙戊庚','丁己','己丁乙','庚壬戊','辛','戊辛丁','壬甲'];
function god(dm,x){const a=stems.indexOf(dm),b=stems.indexOf(x),d=(Math.floor(b/2)-Math.floor(a/2)+5)%5;return [['比肩','劫財'],['食神','傷官'],['偏財','正財'],['七殺','正官'],['偏印','正印']][d][a%2===b%2?0:1];}
function enrich(p){const dm=p.day.stem;return Object.fromEntries(Object.entries(p).map(([k,v])=>[k,{...v,tenGod:k==='day'?'日主':god(dm,v.stem),hiddenStems:[...hidden[branches.indexOf(v.branch)]].map(x=>({stem:x,element:elements[Math.floor(stems.indexOf(x)/2)],tenGod:god(dm,x)}))}]));}
function luck(p,sex,local){if(sex!=='male'&&sex!=='female')return null;const forward=(stems.indexOf(p.year.stem)%2===0)===(sex==='male');const a=stems.indexOf(p.month.stem),b=branches.indexOf(p.month.branch);return {direction:forward?'forward':'reverse',cycles:Array.from({length:8},(_,i)=>{const n=(i+1)*(forward?1:-1);return {order:i+1,pillar:stems[(a+n+20)%10]+branches[(b+n+24)%12]}}),startAge:local?local.getYun(sex==='male'?1:0,2).getStartYear():null,startMonths:local?local.getYun(sex==='male'?1:0,2).getStartMonth():null,startDays:local?local.getYun(sex==='male'?1:0,2).getStartDay():null,limitation:local?'Traditional Yun sect 2, civil time approximation':'Unknown birth time: starting age omitted'};}
function season(p){const dm=stems.indexOf(p.day.stem),e=Math.floor(dm/2),m=branchElements[branches.indexOf(p.month.branch)];const relation=(e-m+5)%5;return {seasonElement:elements[m],dayMasterElement:elements[e],seasonRelation:['same','season generates day master','day master controls season','season controls day master','day master generates season'][relation],limitation:'Seasonal relationship only; not a strength or favorable-element verdict'};}
function forecast(y){if(!Number.isInteger(y)||y<1901||y>2099)throw Error('Invalid forecast year');const months=Array.from({length:12},(_,i)=>{const e=root.Solar.fromYmdHms(y,i+1,15,12,0,0).getLunar().getEightChar();return {month:i+1,year:e.getYear(),pillar:e.getMonth()}});return {year:y,annual:root.Solar.fromYmdHms(y,7,15,12,0,0).getLunar().getEightChar().getYear(),months,method:'Mid-month solar-term pillar samples; January and early February can belong to previous astrological year; not exact transition dates'};}
function calculate(input){
if(!root.Solar)throw Error('Calendar library unavailable');
const {year,month,day,hour=null,minute=0,utcOffset=7}=input;
if(!Number.isInteger(year)||year<1901||year>2099||!Number.isInteger(month)||!Number.isInteger(day)||!Number.isFinite(utcOffset)||utcOffset< -12||utcOffset>14||!Number.isInteger(minute)||minute<0||minute>59||(hour!==null&&(!Number.isInteger(hour)||hour<0||hour>23)))throw Error('Invalid birth data');
const date=new Date(Date.UTC(year,month-1,day));if(date.getUTCFullYear()!==year||date.getUTCMonth()+1!==month||date.getUTCDate()!==day)throw Error('Invalid date');
function at(h,m){const local=root.Solar.fromYmdHms(year,month,day,h,m,0).getLunar().getEightChar();local.setSect(2);
const t=new Date(Date.UTC(year,month-1,day,h,m)+(8-utcOffset)*3600000);
const solar=root.Solar.fromYmdHms(t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate(),t.getUTCHours(),t.getUTCMinutes(),0).getLunar().getEightChar();
const p={year:pillar(solar.getYear()),month:pillar(solar.getMonth()),day:pillar(local.getDay())};if(hour!==null)p.hour=pillar(local.getTime());return p;}
const candidates=hour===null?[at(0,0),at(12,0),at(23,59)]:[at(hour,minute)];
const unique=[...new Map(candidates.map(p=>[JSON.stringify(p),p])).values()];
return {method:'BaZi civil time, solar terms UTC+8, day rollover midnight (sect 2)',birthTimeKnown:hour!==null,forecast:forecast(input.forecastYear||new Date().getFullYear()),variants:unique.map(p=>{const counts=Object.fromEntries(elements.map(e=>[e,0]));Object.values(p).forEach(v=>{counts[v.stemElement]++;counts[v.branchElement]++});return {pillars:enrich(p),luck:luck(p,input.sex,hour===null?null:root.Solar.fromYmdHms(year,month,day,hour,minute,0).getLunar().getEightChar()),season:season(p),dayMaster:p.day.stem,dayMasterElement:p.day.stemElement,visibleElementCounts:counts}}),limitations:['Visible elements only; not a measure of strength or favorable elements','No apparent solar time correction','Unknown hour omitted; solar-term boundary variants retained','Luck cycles and strength/favorable element assessment not yet implemented; monthly pillars sampled on the 15th']};
}
root.BaziCore={calculate};
})(typeof globalThis!=='undefined'?globalThis:window);
