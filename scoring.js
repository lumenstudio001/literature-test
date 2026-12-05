/* Deterministic 20-result literary matching engine. Works in browser and Node. */
(function(root){
  'use strict';
  function score(answers, model, questions) {
    if (!Array.isArray(answers) || answers.length !== model.questionIds.length) throw new Error('必须完成30道题');
    if (model.resultIds.length!==20 || model.optionContributions.length!==30) throw new Error('模型数据不完整');
    const ids=model.resultIds, sums=ids.map(()=>0), traits=Object.fromEntries(model.dimensions.map(d=>[d.id,0]));
    answers.forEach((a,i)=>{
      if(typeof a!=='string'||!/^[ABCDE]$/.test(a)) throw new Error(`第${i+1}题答案无效`);
      const j='ABCDE'.indexOf(a), row=model.optionContributions[i][j];
      row.forEach((s,k)=>{if(!Number.isFinite(s))throw new Error('模型数值错误');sums[k]+=s;});
      if(questions){const q=questions[i];if(q.id!==model.questionIds[i]||q.options[j].id!==a) throw new Error('题库与模型顺序不一致');Object.entries(q.options[j].traits).forEach(([d,v])=>traits[d]+=v);}
    });
    const round=s=>Math.round(s*1e12)/1e12;
    const ranking=ids.map((id,i)=>({id,score:sums[i]})).sort((a,b)=>round(b.score)-round(a.score)||(a.id<b.id?-1:a.id>b.id?1:0));
    const margin=ranking[0].score-ranking[1].score;
    const tied=ranking.filter(x=>round(x.score)===round(ranking[0].score)).map(x=>x.id);
    return {winnerId:ranking[0].id,secondId:ranking[1].id,ranking,margin,tied,close:margin<model.closeMargin,traits:questions?traits:null};
  }
  const api={score};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LiteraryScoring=api;
})(typeof globalThis!=='undefined'?globalThis:this);
