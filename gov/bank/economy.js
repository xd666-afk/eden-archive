/* 金融信息栏。计算结果与记账隔离，不用现实日期推进余额、利息或授信。 */
const BankEstimates=(()=>{
  'use strict';
  const {provisional:p}=BankConfig;
  const {rates,prices,income,household,boat}=p;
  const yearSeconds=EUT.day*EUT.year;
  const days=p.referenceSeconds/EUT.day;
  const round=n=>p.rounding==='down'?Math.floor(n):Math.round(n);
  const effective=(code,seconds)=>Math.expm1(Math.log1p(rates[code][1]/10000)*seconds/p.referenceSeconds);
  const annual=code=>effective(code,yearSeconds);
  const percent=code=>(annual(code)*100).toFixed(3)+'%';
  const period=code=>rates[code][2]?`约 ${(days*rates[code][2]).toFixed(1)} 日`:'';
  const label=code=>[rates[code][0],period(code)].filter(Boolean).join(' · ');
  const sum=list=>list.reduce((n,[,v])=>n+v,0);
  function payment(principal,rate,count){
    return rate===0?principal/count:principal*rate/-Math.expm1(-count*Math.log1p(rate));
  }
  function estimate(code,n,term){
    if(!Object.hasOwn(rates,code)||!Number.isSafeInteger(n)||n<=0||n>p.maxPrincipal)
      throw Error('请填写试算范围内的正数金额，最多保留一位小数。');
    const fixed=rates[code][2];
    if(!fixed&&(!Number.isInteger(term)||term<1||term>p.maxTerm))throw Error('试算年数须为 1 至 '+p.maxTerm+' 的整数。');
    if(fixed!==undefined){
      const secs=fixed?fixed*p.referenceSeconds:term*yearSeconds;
      const interest=round(n*effective(code,secs));
      return {interest,total:n+interest,days:secs/EUT.day};
    }
    const exact=payment(n,annual(code),term);
    const total=round(exact*term);
    return {payment:round(exact),total,interest:total-n};
  }
  const budget=[['保障性住房租金',prices.rent],...household];
  const surplus=income.benefit-sum(budget);
  const expenses=[['船员工资（含船长）',boat.workers*income.crew*12],...boat.expenses];
  const turnover=boat.catchKg*boat.perKg,operating=turnover-sum(expenses);
  const borrowed=boat.order-boat.capital;
  const yearly=round(payment(borrowed,effective('production',p.referenceSeconds),boat.payments));
  // 编务公制：一格 0.75 m，一锭 0.5 kg。只把换算后的值交给页面。
  const ship={expenses,turnover,operating,borrowed,yearly,remainder:operating-yearly,periods:boat.order/operating,
    length:boat.lengthM/.75,catchWeight:boat.catchKg/.5,perUnit:boat.perKg*.5};
  return {estimate,period,label,days,annual,percent,budget,surplus,ship,payment};
})();
