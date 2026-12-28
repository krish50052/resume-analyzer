import {getDocument, GlobalWorkerOptions} from 'pdfjs-dist';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
GlobalWorkerOptions.workerSrc = worker;

const skills = ["python","java","javascript","typescript","react","node","node.js","express","fastapi","django","flask","html","css","tailwind","sql","postgresql","mysql","mongodb","redis","aws","azure","gcp","docker","kubernetes","git","github","linux","machine learning","deep learning","nlp","natural language processing","pandas","numpy","scikit-learn","tensorflow","pytorch","transformers","llm","api","rest api","graphql","ci/cd","testing","unit testing","agile","scrum","data analysis","data visualization","power bi","tableau"];
function terms(text){
  const words = text.toLowerCase().replace(/node\.js/g,'node').replace(/[^a-z0-9+#/]+/g,' ').trim().split(/\s+/);
  return new Set([...words,...words.slice(1).map((word,i)=>words[i]+' '+word),...words.slice(2).map((word,i)=>words[i]+' '+words[i+1]+' '+word)]);
}
export async function compare(file,job) {
  if(file.size>10000000) throw new Error('Please use a PDF under 10 MB.');
  const pdf=await getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise;
  let text='';
  try{
    if(pdf.numPages>50) throw new Error('Please use a resume of 50 pages or fewer.');
    for(let n=1;n<=pdf.numPages;n++){
      const page=await pdf.getPage(n);
      text+=' '+(await page.getTextContent()).items.map(i=>i.str).join(' ');
    }
  }finally{await pdf.destroy()}
  if(!text.trim()) throw new Error('Please use a text PDF. Scanned images cannot be read.');
  const have=terms(text),want=terms(job);
  let requested=skills.filter(s=>s!=='node.js' && want.has(s));
  if(!requested.length) requested=[...want].filter(s=>s.length>3&&!s.includes(' ')&&!['with','that','your','from','will','this','have','must','into','should','about','some','looking','experience'].includes(s));
  if(!requested.length) throw new Error('Include specific skills in your job description.');
  const matched=requested.filter(s=>have.has(s)),missing=requested.filter(s=>!have.has(s));
  return {ats_score:Math.round(100*matched.length/requested.length),matched_skills:matched,missing_skills:missing,
    detected_resume_skills:skills.filter(s=>have.has(s)), suggestions:[
      'The score is the percentage of listed terms present in your resume. It does not predict a hiring decision.',
      missing.length?'If relevant, describe how you used '+missing.slice(0,3).join(', ')+' in a project.':'Add a measurable outcome for each project that demonstrates these skills.'
    ]};
}
