import { formulas, quantities } from './formulas.js';

export const defaultParameters = Object.fromEntries(quantities.map(q => [q.id, q.value]));

const normalized = tokens => [...tokens].sort().join('|');
const formulaMap = new Map(formulas.map(formula => [normalized(formula.tokens), formula]));

export function groupTokens(tokens) {
  const groups=[];
  for(const id of tokens){
    const group=groups.find(item=>item.id===id);
    if(group)group.count++;
    else groups.push({id,count:1});
  }
  return groups;
}

export function removeOneToken(tokens,id) {
  const next=[...tokens];
  const index=next.indexOf(id);
  if(index>=0)next.splice(index,1);
  return next;
}

export function matchFormula(tokens) {
  return formulaMap.get(normalized(tokens)) ?? null;
}

export function getSuggestions(tokens, limit = 4) {
  const selected = new Map(groupTokens(tokens).map(({id,count})=>[id,count]));
  return formulas
    .map(formula => {
      const remaining=new Map(selected);
      const missing=[];
      let overlap=0;
      for(const token of formula.tokens){
        if((remaining.get(token)??0)>0){remaining.set(token,remaining.get(token)-1);overlap++;}
        else missing.push(token);
      }
      return {formula,missing,overlap,extra:[...remaining.values()].some(count=>count>0)};
    })
    .filter(item => item.overlap && item.missing.length && !item.extra)
    .sort((a,b) => a.missing.length - b.missing.length || b.overlap - a.overlap || a.formula.tokens.length - b.formula.tokens.length)
    .slice(0, limit);
}

export function evaluateFormula(formula, parameters = defaultParameters) {
  if (!formula) return null;
  const value = formula.compute(parameters);
  return { value, unit: formula.unit };
}

export function formatValue(value) {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const magnitude = Math.abs(value);
  if (magnitude >= 1e5 || magnitude < 1e-3) return value.toExponential(3).replace('e+', ' × 10^').replace('e-', ' × 10^-');
  return Number(value.toPrecision(4)).toLocaleString('zh-CN', { maximumFractionDigits: 4 });
}
