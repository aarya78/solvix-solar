// One-time extraction: data templates only, no executable formulas in the database.
import fs from 'node:fs'
import ts from '../backend/node_modules/typescript-ast/lib/typescript.js'
const texts={solar:{},wind:{},battery:{},panel:{},panelAdvanced:{}}
if(fs.existsSync('backend/src/tools/config-text.ts')){const previous=fs.readFileSync('backend/src/tools/config-text.ts','utf8');const parsed=JSON.parse(previous.slice(previous.indexOf('= ')+2,previous.indexOf('\nexport const toolLabels')));for(const key of Object.keys(texts))Object.assign(texts[key],parsed[key])}
const groups={calcSolar:'solar',calcWind:'wind',calcBattery:'battery',sheetWeight:'panel',recommend:'panel',calcPanel:'panel',buildSummary:'panel'}
for(const file of ['backend/src/tools/calculators.ts','backend/src/tools/panelDesigner.ts']){
 const source=fs.readFileSync(file,'utf8'),ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true)
 const edits=[]
 const variableName=n=>{for(let p=n.parent;p;p=p.parent){if(ts.isVariableDeclaration(p)&&ts.isIdentifier(p.name))return p.name.text;if(ts.isPropertyAssignment(p)&&ts.isIdentifier(p.name))return p.name.text}return 'text'}
 function replaceText(group,n,value){let key=variableName(n)+'_'+value.replace(/[^a-zA-Z0-9 ]/g,'').trim().split(/\s+/).slice(0,4).join('_').slice(0,55);let base=key,index=2;while(Object.hasOwn(texts[group],key)&&texts[group][key]!==value)key=base+index++;texts[group][key]=value;return `c.text.${key}`}
 function render(n,group){
  if(ts.isTemplateExpression(n)){
   const chunks=[n.head.text,...n.templateSpans.map(s=>s.literal.text)]
   const text=chunks.map((s,i)=>s+(i<n.templateSpans.length?`{${i}}`:'')).join('')
   return `renderText(${replaceText(group,n,text)}, [${n.templateSpans.map(s=>render(s.expression,group)).join(', ')}])`
  }
  if((ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n))&&(/[a-zA-Z]/.test(n.text)||n.text==='—')){
   const p=n.parent
   if(ts.isBinaryExpression(p)&&[ts.SyntaxKind.EqualsEqualsEqualsToken,ts.SyntaxKind.ExclamationEqualsEqualsToken,ts.SyntaxKind.EqualsEqualsToken,ts.SyntaxKind.ExclamationEqualsToken].includes(p.operatorToken.kind)||ts.isPropertyAssignment(p)&&p.name===n||ts.isPropertyAssignment(p)&&['tone','poles','kind'].includes(p.name.getText(ast))||ts.isLiteralTypeNode(p))return n.getText(ast)
   return replaceText(group,n,n.text)
  }
  let result=n.getText(ast),children=[];ts.forEachChild(n,c=>{children.push(c)})
  for(const child of children.sort((a,b)=>b.getStart()-a.getStart())){const next=render(child,group);result=result.slice(0,child.getStart()-n.getStart())+next+result.slice(child.end-n.getStart())}
  return result
 }
 for(const node of ast.statements)if(ts.isFunctionDeclaration(node)&&node.name&&groups[node.name.text]&&node.body){const group=groups[node.name.text];edits.push({start:node.body.getStart(),end:node.body.end,text:render(node.body,group)})}
 let updated=source;for(const edit of edits.sort((a,b)=>b.start-a.start))updated=updated.slice(0,edit.start)+edit.text+updated.slice(edit.end)
 fs.writeFileSync(file,updated)
}
const cms=fs.readFileSync('backend/src/cms/defaults.ts','utf8');const defaults=JSON.parse(cms.slice(cms.indexOf('= ')+2,cms.indexOf('\n\nexport type')))
const labels={solar:defaults['tools.solar'],wind:defaults['tools.wind'],battery:defaults['tools.battery'],panel:defaults['home.panelDesigner'],panelAdvanced:defaults['panelDesigner.page']}
fs.writeFileSync('backend/src/tools/config-text.ts','// Original result wording and interface labels, extracted before refactoring.\nexport const toolText = '+JSON.stringify(texts,null,2)+'\nexport const toolLabels = '+JSON.stringify(labels,null,2)+'\n')
console.log(Object.fromEntries(Object.entries(texts).map(([key,value])=>[key,Object.keys(value).length])))
