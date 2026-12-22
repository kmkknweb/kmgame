/* BaZi prototype: civil birth time converted to UTC+8 for solar-term boundaries.
 * Day/hour pillars use local civil time, not apparent solar time. */
(function(root){
'use strict';
const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
const elements=['ไม้','ไฟ','ดิน','ทอง','น้ำ'],branchElements=[4,2,0,0,2,1,1,2,3,3,2,4];
function pillar(gz){const s=stems.indexOf(gz[0]),b=branches.indexOf(gz[1]);if(s<0||b<0)throw Error('Invalid pillar');return {gz,stem:gz[0],branch:gz[1],stemElement:elements[Math.floor(s/2)],branchElement:elements[branchElements[b]],polarity:s%2?'หยิน':'หยาง'};}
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
return {method:'BaZi civil time, solar terms UTC+8, day rollover midnight (sect 2)',birthTimeKnown:hour!==null,variants:unique.map(p=>{const counts=Object.fromEntries(elements.map(e=>[e,0]));Object.values(p).forEach(v=>{counts[v.stemElement]++;counts[v.branchElement]++});return {pillars:p,dayMaster:p.day.stem,dayMasterElement:p.day.stemElement,visibleElementCounts:counts}}),limitations:['Visible elements only; not a measure of strength or favorable elements','No apparent solar time correction','Unknown hour omitted; solar-term boundary variants retained','Luck cycles and annual/monthly analysis not yet implemented']};
}
root.BaziCore={calculate};
})(typeof globalThis!=='undefined'?globalThis:window);
