"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export function PortfolioExperience() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    document.body.classList.add('portfolio-v2-active');
    const byId = <T extends HTMLElement = HTMLElement,>(id: string): T => {
      const element = root.querySelector<T>(`#${CSS.escape(id)}`);
      if (!element) throw new Error(`Portfolio V2 is missing required element #${id}`);
      return element;
    };
    const qs = <T extends HTMLElement = HTMLElement,>(selector: string): T => {
      const element = root.querySelector<T>(selector);
      if (!element) throw new Error(`Portfolio V2 is missing required selector: ${selector}`);
      return element;
    };
    const qsa = <T extends HTMLElement = HTMLElement,>(selector: string): T[] =>
      Array.from(root.querySelectorAll<T>(selector));
    const cleanups: Array<() => void> = [];
    const motionTweens: gsap.core.Tween[] = [];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const allow3D = () => !reduceMotion.matches && finePointer.matches;
    const tiltTargets = () => Array.from(root.querySelectorAll<HTMLElement>(
      '.story-note, .skill-card, .project-feature, .cert, .social-card'
    ));
    // Direct interaction with original DOM elements, not a replacement canvas or image.
    const resetTilt = (element: HTMLElement) => {
      gsap.to(element, { rotationX: 0, rotationY: 0, x: 0, y: 0, duration: .5,
        ease: 'power3.out', overwrite: true,
        onComplete: () => gsap.set(element, { clearProps: 'transform' })
      });
    };
    const registerTilt = (element: HTMLElement) => {
      const factor = element.classList.contains('ai-core') ? 18 :
        element.classList.contains('project-feature') ? 11 : 7;
      const move = (event: PointerEvent) => {
        if (!allow3D() || event.pointerType === 'touch') return;
        const rect = element.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - .5) * 2;
        const y = ((event.clientY - rect.top) / rect.height - .5) * 2;
        gsap.to(element, {
          rotationY: x * factor, rotationX: -y * factor,
          x: x * (factor / 3), y: y * (factor / 3),
          transformPerspective: 1000, duration: .4, ease: 'power2.out', overwrite: true
        });
      };
      const leave = () => resetTilt(element);
      element.addEventListener('pointermove', move, { passive: true });
      element.addEventListener('pointerleave', leave);
      cleanups.push(() => {
        element.removeEventListener('pointermove', move);
        element.removeEventListener('pointerleave', leave);
        gsap.killTweensOf(element);
        gsap.set(element, { clearProps: 'transform' });
      });
    };
    tiltTargets().forEach(registerTilt);
    // The existing AI tile is the sun; the original four text cards now
    // move along elliptical orbits. No image/canvas replacements are used.
    const hero = root.querySelector<HTMLElement>('.hero-art');
    let orbitFrame = 0;
    let orbitLast = 0;
    let orbitElapsed = 0;
    let orbitFrozen = false;
    if (hero) {
      const sun = hero.querySelector<HTMLElement>('.ai-core');
      const planets = Array.from(hero.querySelectorAll<HTMLElement>('.float-card'));
      const orbitOffsets = [3.8, 0.5, 2.35, 5.35];
      const planetSpeeds = [.19, .15, .17, .13];
      let targetX = 0;
      let targetY = 0;
      const onHeroMove = (event: PointerEvent) => {
        if (!allow3D() || event.pointerType === 'touch') return;
        const rect = hero.getBoundingClientRect();
        targetX = (event.clientX - rect.left) / rect.width - .5;
        targetY = (event.clientY - rect.top) / rect.height - .5;
        if(sun) gsap.to(sun, {
          rotationY:targetX*26,rotationX:-targetY*18,
          x:targetX*10,y:targetY*10,
          duration:.65,ease:'power2.out',overwrite:true
        });
      };
      const resetHero = () => {
        targetX=0; targetY=0;
        if(sun) gsap.to(sun, {rotationY:0,rotationX:0,x:0,y:0,
          duration:.8,ease:'power2.out',overwrite:true});
      };
      const tick = (now: number) => {
        orbitFrame = window.requestAnimationFrame(tick);
        if(!entered || current !== 0 || document.hidden || reduceMotion.matches){
          orbitLast=now;
          if(reduceMotion.matches && !orbitFrozen){
            planets.forEach(p=>gsap.set(p,{clearProps:'transform,opacity'}));
            orbitFrozen=true;
          }
          return;
        }
        orbitFrozen=false;
        orbitLast=now;
        if(now-orbitElapsed<24)return; // ~40fps, inexpensive DOM-only animation
        const time=now/1000;
        const width=hero.clientWidth;
        const height=hero.clientHeight;
        const radiusX=Math.max(92,Math.min(width*.35,205));
        const radiusY=Math.max(74,Math.min(height*.34,142));
        planets.forEach((p,index)=>{
          const angle=time*planetSpeeds[index]+orbitOffsets[index];
          const depth=Math.sin(angle);
          const x=Math.cos(angle)*radiusX;
          const y=depth*radiusY;
          const scale=0.89+(depth+1)*.095;
          gsap.set(p,{xPercent:-50,yPercent:-50,x:x+targetX*(index+1)*2,y:y+targetY*(index+1)*2,
            z:depth*35,scale,rotationX:0,rotationY:0,force3D:true});
          p.style.zIndex=depth>0?'6':'2';
        });
        orbitElapsed=now;
      };
      orbitFrame=window.requestAnimationFrame(tick);
      hero.addEventListener('pointermove',onHeroMove,{passive:true});
      hero.addEventListener('pointerleave',resetHero);
      cleanups.push(()=>{
        window.cancelAnimationFrame(orbitFrame);
        hero.removeEventListener('pointermove',onHeroMove);
        hero.removeEventListener('pointerleave',resetHero);
        if(sun)gsap.killTweensOf(sun);
        planets.forEach(p=>gsap.set(p,{clearProps:'transform,opacity,zIndex'}));
      });
    }
    const activeTimers = new Set<number>();
    const later = (fn: () => void, delay: number) => {
      const id = window.setTimeout(() => { activeTimers.delete(id); fn(); }, delay);
      activeTimers.add(id);
      return id;
    };
    const listen = <TEvent extends Event = Event,>(
      target: EventTarget | null,
      event: string,
      handler: (event: TEvent) => void,
      options?: AddEventListenerOptions | boolean
    ) => {
      if (!target) return;
      const listener = handler as EventListener;
      target.addEventListener(event, listener, options);
      cleanups.push(() => target.removeEventListener(event, listener, options));
    };
    
const intro=byId('intro'),site=byId('site'),track=byId('track'),panels=[...qsa('.panel')],nav=[...qsa('.nav-btn[data-go]')];let current=0,entered=false,introTimers: number[]=[],introStarted=false,navigationLocked=false,navigationReleaseTimer:number|null=null;
const introStages=[...qsa('.intro-stage')];
function clearIntroTimers(){introTimers.forEach(clearTimeout);introTimers=[];}
function showIntroStage(index: number){introStages.forEach((stage,n)=>stage.classList.toggle('active',n===index));byId<HTMLElement>('introProgress').style.width=`${((index+1)/3)*100}%`;}
function enter(){
 if(entered)return;
 entered=true;clearIntroTimers();site.classList.add('ready');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tv=intro.querySelector<HTMLElement>('.intro-stage.active .hero-tv');
 if(reduced||!tv||typeof tv.animate!=='function'){intro.classList.add('off','hidden');return;}
 const animation=tv.animate([{scale:'1'},{scale:'2.8',offset:.75},{scale:'4.5'}],{duration:850,easing:'cubic-bezier(.65,0,.2,1)'});
 intro.animate([{opacity:1},{opacity:1,offset:.45},{opacity:0}],{duration:850,fill:'forwards'});
 later(()=>{intro.classList.add('off','hidden');animation.cancel();intro.getAnimations().forEach(a=>a.cancel());},860);
}
function startIntro(){if(introStarted||entered)return;introStarted=true;showIntroStage(0);introTimers.push(later(()=>showIntroStage(1),650));introTimers.push(later(()=>showIntroStage(2),1550));introTimers.push(later(()=>{if(!entered)enter()},3150));}
listen(byId('enterBtn'),'click',enter);listen(byId('skipBtn'),'click',enter);startIntro();
// Continuous, reversible chapter scrubbing. The original track is row-reversed,
// so positive translateX is intentional. No change to the existing page layout.
const vp=byId('viewport');
let scrub=0;
let scrubDirection=0;
let scrubNeighbor=-1;
let lastWheel=0;
let readingGesture=false;
let touchReading=false;
const navClasses=['active','entering-forward','entering-backward','leaving-forward','leaving-backward'];
function updateNavigation(){
  nav.forEach((button,index)=>{
    button.classList.toggle('active',index===current);
    if(index===current)button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  });
  byId<HTMLElement>('counter').textContent=`${String(current+1).padStart(2,'0')} / 07`;
  byId<HTMLElement>('progressFill').style.width=`${((current+1)/panels.length)*100}%`;
  byId<HTMLElement>('sectionLabel').textContent=(panels[current].dataset.title ?? '').toUpperCase();
  byId<HTMLButtonElement>('prevBtn').disabled=current===0;
  byId<HTMLButtonElement>('nextBtn').disabled=current===panels.length-1;
}
function clearScrub(){
  scrub=0;scrubDirection=0;scrubNeighbor=-1;
  track.classList.remove('pt-scrubbing');
  panels.forEach((panel,index)=>{
    panel.style.removeProperty('transform');
    panel.style.removeProperty('opacity');
    panel.style.removeProperty('filter');
    panel.classList.remove('pt-scrub-panel',...navClasses);
    panel.classList.toggle('active',index===current);
    panel.setAttribute('aria-hidden',String(index!==current));
    panel.inert=index!==current;
  });
}
function go(i:number,immediate=false){
  const nextIndex=Math.max(0,Math.min(panels.length-1,i));
  if(navigationLocked&&!immediate)return;
  const previous=current;
  if(nextIndex===current&&scrub===0)return;
  if(navigationReleaseTimer!==null)window.clearTimeout(navigationReleaseTimer);
  current=nextIndex;
  const wasScrubbing=track.classList.contains('pt-scrubbing');
  clearScrub();
  if(immediate||reduceMotion.matches){
    track.classList.add('pt-scrubbing');
    track.style.transform=`translate3d(${current*100}vw,0,0)`;
    updateNavigation();
    navigationLocked=false;
    return;
  }
  // Explicit navigation controls retain the original smooth page turn.
  const direction=nextIndex>previous?'forward':'backward';
  if(!wasScrubbing&&previous!==current){
    panels[previous].classList.add(`leaving-${direction}`);
    panels[current].classList.add(`entering-${direction}`);
    requestAnimationFrame(()=>panels[current].classList.remove(`entering-${direction}`));
  }
  track.style.transform=`translate3d(${current*100}vw,0,0)`;
  updateNavigation();
  navigationLocked=true;
  navigationReleaseTimer=later(()=>{
    navigationLocked=false;navigationReleaseTimer=null;
    panels.forEach(p=>p.classList.remove('leaving-forward','leaving-backward'));
  },980);
}
function paintScrub(){
  const next=current+scrubDirection;
  if(next<0||next>=panels.length||!scrubDirection)return;
  if(scrubNeighbor!==next){
    if(scrubNeighbor>=0){
      const old=panels[scrubNeighbor];
      old.classList.remove('pt-scrub-panel');
      old.style.removeProperty('transform');old.style.removeProperty('opacity');old.style.removeProperty('filter');
    }
    scrubNeighbor=next;
  }
  const p=Math.min(1,Math.max(0,scrub));
  const outgoing=panels[current],incoming=panels[next];
  track.classList.add('pt-scrubbing');
  track.style.transform=`translate3d(${(current+scrubDirection*p)*100}vw,0,0)`;
  [outgoing,incoming].forEach(panel=>{panel.classList.add('pt-scrub-panel');panel.style.filter='none';});
  const dir=scrubDirection;
  outgoing.style.transform=`translateZ(${-70*p}px) rotateY(${dir*12*p}deg) scale(${1-.035*p})`;
  incoming.style.transform=`translateZ(${-70*(1-p)}px) rotateY(${-dir*12*(1-p)}deg) scale(${1-.035*(1-p)})`;
  outgoing.style.opacity=String(1-.22*p);
  incoming.style.opacity=String(.78+.22*p);
  byId<HTMLElement>('progressFill').style.width=`${((current+1+dir*p)/panels.length)*100}%`;
}
function addScroll(delta:number){
  if(!entered||navigationLocked||Math.abs(delta)<.01)return;
  const direction=delta>0?1:-1;
  if(!scrubDirection){
    if(current+direction<0||current+direction>=panels.length)return;
    scrubDirection=direction;
  }
  const distance=Math.max(280,Math.min(680,vp.clientWidth*.52));
  scrub+=delta*scrubDirection/distance;
  if(scrub<=0){
    clearScrub();
    track.classList.add('pt-scrubbing');
    track.style.transform=`translate3d(${current*100}vw,0,0)`;
    updateNavigation();return;
  }
  if(scrub>=1){
    go(current+scrubDirection,true);
    // One gesture cannot carry its momentum across multiple chapters.
    readingGesture=true;return;
  }
  if(reduceMotion.matches){
    // Keep text and page still until enough input has accumulated.
    return;
  }
  paintScrub();
}
function canRead(panel:HTMLElement,delta:number){
  return panel.scrollHeight>panel.clientHeight+2 &&
    (delta>0?panel.scrollTop+panel.clientHeight<panel.scrollHeight-2:panel.scrollTop>2);
}
nav.forEach(b=>listen(b,'click',()=>go(Number(b.dataset.go))));
byId<HTMLButtonElement>('prevBtn').onclick=()=>go(current-1);
byId<HTMLButtonElement>('nextBtn').onclick=()=>go(current+1);
qsa('[data-next]').forEach(b=>listen(b,'click',()=>go(Number(b.dataset.next))));
listen<KeyboardEvent>(window,'keydown',e=>{
  if(byId('modal').classList.contains('show')){if(e.key==='Escape')closeModal();return;}
  const target=e.target as HTMLElement|null;
  if(target&&(target.isContentEditable||['INPUT','TEXTAREA','SELECT','BUTTON','A'].includes(target.tagName)))return;
  if(!entered)return;
  const forward=['ArrowRight','ArrowDown','PageDown'].includes(e.key);
  const backward=['ArrowLeft','ArrowUp','PageUp'].includes(e.key);
  if(!forward&&!backward)return;
  const vertical=['ArrowDown','ArrowUp','PageDown','PageUp'].includes(e.key);
  if(vertical&&scrub===0&&canRead(panels[current],forward?1:-1))return;
  e.preventDefault();go(current+(forward?1:-1));
});
listen<WheelEvent>(vp,'wheel',e=>{
  if(!entered||e.ctrlKey)return;
  const target=e.target as HTMLElement|null;
  if(target?.closest('input,textarea,select,[contenteditable="true"],#modal'))return;
  if(byId('modal').classList.contains('show'))return;
  const now=performance.now();
  if(now-lastWheel>180)readingGesture=false;
  lastWheel=now;
  const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
  const raw=horizontal?e.deltaX:e.deltaY;
  const delta=raw*(e.deltaMode===1?16:e.deltaMode===2?vp.clientHeight:1);
  if(!horizontal&&scrub===0&&canRead(panels[current],delta)){
    readingGesture=true;return; // native reading, including trackpad momentum
  }
  if(e.cancelable)e.preventDefault();
  if(readingGesture||navigationLocked)return;
  addScroll(delta);
},{passive:false});
let touchX=0,touchY=0,touchAxis:'horizontal'|'vertical'|null=null,touchIsInteractive=false;
let touchDelta=0;
const swipeIgnoredTargets='a,button,input,textarea,select,label,[role="button"],[contenteditable="true"],#modal';
listen<TouchEvent>(vp,'touchstart',event=>{
  if(event.touches.length!==1){touchIsInteractive=true;return;}
  const touch=event.touches[0];
  touchX=touch.clientX;touchY=touch.clientY;touchAxis=null;touchDelta=0;
  touchReading=false;readingGesture=false;
  touchIsInteractive=event.target instanceof Element&&Boolean(event.target.closest(swipeIgnoredTargets));
},{passive:true});
listen<TouchEvent>(vp,'touchmove',event=>{
  if(!entered||touchIsInteractive||event.touches.length!==1)return;
  const touch=event.touches[0];
  const dx=touchX-touch.clientX,dy=touchY-touch.clientY;
  if(!touchAxis){
    if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
    touchAxis=Math.abs(dx)>Math.abs(dy)*1.18?'horizontal':'vertical';
    if(touchAxis==='vertical'&&scrub===0&&canRead(panels[current],dy))touchReading=true;
  }
  touchX=touch.clientX;touchY=touch.clientY;
  if(event.cancelable)event.preventDefault();
  if(touchReading){panels[current].scrollTop+=dy;return;}
  if(readingGesture)return;
  touchDelta=touchAxis==='horizontal'?dx:dy;
  addScroll(touchDelta*1.5);
},{passive:false});
listen<TouchEvent>(vp,'touchend',()=>{touchAxis=null;touchReading=false;},{passive:true});
listen<TouchEvent>(vp,'touchcancel',()=>{touchAxis=null;touchReading=false;touchIsInteractive=false;},{passive:true});
clearScrub();updateNavigation();
// Project details
type ProjectDetail = { n:string; title:string; intro:string; problem:string; approach:string; stack:string; details:string[]; future:string; link?:string; linkLabel?:string; watermark?:string; highlights?:Array<{value:string;label:string}>; note:string };
const projects: Record<string, ProjectDetail> = {
synapse:{n:'01 / FLAGSHIP CASE STUDY',title:'SYNAPSE — Enterprise Grounded RAG',intro:'An enterprise AI knowledge platform designed to make answers useful and trustworthy by retrieving evidence while respecting the permissions attached to that evidence.',problem:'Enterprise knowledge is fragmented. A useful assistant must retrieve relevant context, cite its sources and prevent users from receiving information they are not authorised to see.',approach:'Designed a retrieval pipeline using dense and lexical search with reranking, then connected retrieved evidence to grounded generation. Added authorization before retrieval and tenant boundaries to support secure use.',stack:'Python · FastAPI · React · LangChain · FAISS · PyTorch · LoRA · PEFT · Docker',details:['77 documents and approximately 9,760 indexed chunks in the documented build.','Under 100 ms retrieval latency and 92%+ response relevance, as reported in the resume.','LoRA/PEFT workflow with a reported 60% GPU memory reduction and 91%+ F1-score.','RBAC, document-level access control, tenant isolation and pre-retrieval authorization.','Approximately 142 ms end-to-end latency; 395/395 regression tests reported passing.'],future:'Further work could include broader evaluation sets, cost/latency observability, more ingestion connectors and systematic tenant-scale load testing.',link:'https://synapse-enterprise-rag.onrender.com/#conversations',linkLabel:'Open live SYNAPSE platform ↗',watermark:'SYNAPSE',highlights:[{value:'9,760',label:'Indexed chunks'},{value:'142 ms',label:'End-to-end latency'},{value:'60%',label:'GPU memory reduction'}],note:'Explore the live conversations interface. Performance figures shown here are the project figures already documented in the résumé and engineering notes.'},
agents:{n:'02 / MULTI-AGENT ENGINEERING',title:'28-Agent AI Engineering Organisation',intro:'A multi-agent concept focused on organising specialised AI agents into teams that can contribute to end-to-end engineering workflows.',problem:'Large software tasks involve research, planning, implementation, testing and review. Coordinating these responsibilities is a systems problem, not just a prompt-writing problem.',approach:'This demo presents the project as an in-progress case study. The public repository currently has little project documentation, so individual agent names, team responsibilities and orchestration details must be filled from the actual source workspace before publication.',stack:'Multi-agent orchestration · Agent collaboration · Tool use · Memory · Engineering workflows — confirm against implementation',details:['The stated project scope is 28 agents.','The portfolio should visualise the actual team and agent map once verified.','Add real orchestration, memory, task routing and quality-control evidence from the implementation.','Distinguish original work from any external frameworks or forks.'],future:'Publish an architecture README, agent responsibility matrix, example execution trace, evaluation results and a reproducible demo.',link:'https://github.com/Tejesh135/AI---Engg---Agents',watermark:'28 AGENTS',highlights:[{value:'28',label:'Specialised agents'},{value:'Multi-agent',label:'Coordination model'},{value:'Engineering',label:'End-to-end workflow'}],note:'Public repo documentation is currently incomplete; this page intentionally avoids invented implementation claims.'},
neuralretail:{n:'03 / APPLIED ML',title:'NeuralRetail Recommendation Engine',intro:'An intelligent retail analytics and recommendation project focused on demand forecasting, inventory signals and customer segmentation.',problem:'Retail teams need useful demand and customer signals from large transactional datasets. The existing project record identifies imbalanced transactional data and inventory-demand prediction as the central challenges.',approach:'The documented approach includes data imputation, SMOTE for class balancing and TensorFlow/Keras deep-learning models for time-series forecasting, with a FastAPI layer described for serving predictions.',stack:'Python · TensorFlow · Keras · Pandas · Scikit-Learn · FastAPI',details:['Worked with large, imbalanced transactional datasets for retail analytics.','Applied data imputation and SMOTE to address data-quality and class-balance challenges.','Used TensorFlow and Keras to build deep-learning models for time-series demand forecasting.','The existing project record describes API deployment using Flask/FastAPI for frontend integration.'],future:'Add a documented evaluation split, forecasting baselines, error metrics by product segment and a reproducible API demonstration.',link:'/projects/neural-retail',linkLabel:'Open NeuralRetail case study ↗',watermark:'NEURAL RETAIL',highlights:[{value:'SMOTE',label:'Class balancing'},{value:'TensorFlow',label:'Time-series models'},{value:'FastAPI',label:'Prediction API'}],note:'Project summary is based on the existing Portfolio1 project record. Add verified forecasting metrics before claiming quantified business impact.'},
task:{n:'04 / FULL-STACK PRODUCT',title:'Team Task Manager',intro:'A collaborative project and task management application built with a React frontend, Node/Express backend and MongoDB.',problem:'Teams need a central place to organise projects, assign work, track status and understand activity without losing visibility across tasks.',approach:'Implemented authentication, role-based access, project and task workflows, search, pagination, comments, activity logs and analytics views.',stack:'React · Vite · Node.js · Express.js · MongoDB · JWT · Tailwind CSS · Zod',details:['Admin and Member permission levels.','Protected APIs and frontend routes with JWT authentication.','Project/task management, comments and activity tracking.','Paginated API endpoints with search and filtering.','Resume-reported outcomes include sub-200 ms query responses, 15+ bugs identified pre-deployment and 99.2% uptime.'],future:'Add richer audit trails, notifications, team-level analytics, automated test coverage and accessible collaboration workflows.',link:'https://github.com/Tejesh135/Full-Stack',watermark:'TASK MANAGER',highlights:[{value:'JWT',label:'Authentication'},{value:'RBAC',label:'Admin and member roles'},{value:'REST',label:'Project and task APIs'}],note:'Performance and uptime figures are resume-reported.'},
bert:{n:'05 / NLP & DEEP LEARNING',title:'BERT Sentiment Analysis',intro:'A BERT fine-tuning workflow for classifying Amazon review text as positive or negative.',problem:'Simple keyword-based sentiment methods can miss context. Transformer models can represent language with more contextual information.',approach:'The repository documents preprocessing Amazon review data in fastText format, fine-tuning BERT using PyTorch and Hugging Face Transformers, evaluating the model and supporting prediction.',stack:'Python · PyTorch · Hugging Face Transformers · BERT · NLP',details:['Preprocessing and training pipeline for review text.','Fine-tuning BERT for binary sentiment classification.','Model evaluation and real-time prediction flow.','Designed to be adapted for additional review datasets.'],future:'Explore multi-class sentiment, calibration, explainability, domain adaptation and monitored deployment.',link:'https://github.com/Tejesh135/Sentiment-Analysis-',watermark:'BERT NLP',highlights:[{value:'BERT',label:'Transformer model'},{value:'2 classes',label:'Positive / negative'},{value:'PyTorch',label:'Fine-tuning'}],note:'Do not add accuracy numbers unless supported by the repository evaluation.'}}
type Credential = {
  title: string;
  issuer: string;
  year: string;
  description: string;
  badge: string;
  certificate: string | null;
};
const certs: Record<string, Credential> = {
  awsml: {
    title: "AWS Certified Machine Learning Engineer – Associate",
    issuer: "Amazon Web Services",
    year: "2025",
    description: "Validation of expertise in building, training, tuning, and deploying machine learning models on AWS for complex business use cases.",
    badge: "/badges/aws-certified-machine-learning-engineer-associate.png",
    certificate: "/certificates/aws-ml.png"
  },
  awsaip: {
    title: "AWS Certified AI Practitioner",
    issuer: "Amazon Web Services",
    year: "2025",
    description: "Proof of foundational understanding of artificial intelligence, machine learning concepts, and associated generative AI technologies on AWS.",
    badge: "/badges/aws-certified-ai-practitioner.png",
    certificate: "/certificates/aws-ai.png"
  },
  awscp: {
    title: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services",
    year: "2025",
    description: "Core cloud computing concepts, AWS services, security, architecture, pricing, and support models.",
    badge: "/badges/aws-certified-cloud-practitioner.png",
    certificate: "/certificates/aws-cloud.png"
  },
  sapgen: {
    title: "SAP Certified - SAP Generative AI Developer",
    issuer: "SAP",
    year: "2026",
    description: "Professional certification focused on developing Generative AI solutions using SAP technologies, with an emphasis on foundation models, AI capabilities, and enterprise-focused Generative AI development.",
    badge: "/badges/sap-gen-ai-developer.png",
    certificate: "/certificates/sap-gen-ai-developer.jpg"
  },
  azure: {
    title: "Microsoft Certified: Azure AI Apps and Agents Developer Associate",
    issuer: "Microsoft",
    year: "2026",
    description: "Professional certification validating skills in designing, building, and deploying AI solutions on Microsoft Azure, with an emphasis on creating intelligent agents, natural language processing, and integrating Azure OpenAI services.",
    badge: "/badges/microsoft.svg",
    certificate: "/certificates/microsoft-azure-ai.jpg"
  },
  iabac: {
    title: "Data Science Foundation - IABAC",
    issuer: "IABAC",
    year: "2026",
    description: "Foundation certification covering core Data Science concepts including data analysis, statistical thinking, machine learning fundamentals, and transforming data into meaningful insights.",
    badge: "/badges/iabac.png",
    certificate: "/certificates/iabac-data-science.jpg"
  },
  google: {
    title: "Google Data Analytics Professional",
    issuer: "Google",
    year: "2026",
    description: "Professional credential covering data cleaning, analysis, visualization, and programming with R and SQL for business intelligence.",
    badge: "/badges/google-data-analytics-professional-certificate-v-3.png",
    certificate: "/certificates/google-data-analytics.jpg"
  },
  sapana: {
    title: "SAP Certified Data Analyst",
    issuer: "SAP",
    year: "2026",
    description: "Validation of skills in business intelligence, data modeling, predictive analytics, and dashboard design using SAP Analytics Cloud.",
    badge: "/badges/sap-certified-data-analyst-sap-analytics-cloud.png",
    certificate: "/certificates/sap-data-analyst.jpg"
  },
  pearson: {
    title: "Pearson MePro Level 10 Expert",
    issuer: "Pearson",
    year: "2024",
    description: "High-level English language proficiency credential validating advanced communication skills for global business environments.",
    badge: "/badges/pearson-mepro-level-10-expert.png",
    certificate: null
  }
};
function openModal(meta: string, title: string, html: string){byId('modalMeta').textContent=meta;byId('modalTitle').textContent=title;byId('modalBody').innerHTML=html;byId('modal').classList.add('show');byId('modalClose').focus()}
function closeModal(){byId('modal').classList.remove('show')};byId('modalClose').onclick=closeModal;listen<MouseEvent>(byId('modal'),'click',e=>{if((e.target as HTMLElement|null)?.id==='modal')closeModal()});
function showProjectDetails(key: string){
  const p=projects[key];
  if(!p)return;
  const linkMarkup=p.link
    ? `<a class="btn" style="display:inline-block;margin-top:10px" href="${p.link}" target="_blank" rel="noreferrer">${p.linkLabel ?? 'Open project ↗'}</a>`
    : '';
  openModal(p.n,p.title,`<p>${p.intro}</p><h3>Problem statement</h3><p>${p.problem}</p><h3>Why and how I approached it</h3><p>${p.approach}</p><h3>Technology</h3><p>${p.stack}</p><h3>Implementation & evidence</h3><ul>${p.details.map(x=>`<li>${x}</li>`).join('')}</ul><h3>Future direction</h3><p>${p.future}</p><p class="footer-note">${p.note}</p>${linkMarkup}`);
}
qsa('[data-open]').forEach(button=>listen(button,'click',()=>{
  const key=button.dataset.open;
  if(key==='introStory'){
    openModal('WHY I CHOSE THIS FIELD','Curiosity, then engineering',`<p>I chose AI and Machine Learning because they combine analytical thinking with the ability to build things that can learn, adapt and help people make better decisions.</p><h3>What keeps me interested</h3><p>Not only the model itself, but the full system around it: reliable data, retrieval quality, access control, deployment, monitoring and user experience.</p><h3>Where I want to go</h3><p>To become an AI Engineer capable of creating secure, production-grade intelligent systems and multi-agent applications.</p>`);
    return;
  }
  if(key)showProjectDetails(key);
}));
function selectProject(key: string){
  const p=projects[key];
  if(!p)return;
  const projectKeys=Object.keys(projects);
  const projectIndex=projectKeys.indexOf(key);
  qsa('.project-row').forEach(button=>button.classList.toggle('selected',button.dataset.project===key));
  const feature=byId('projectFeature');
  feature.setAttribute('data-watermark',p.watermark ?? p.title.toUpperCase());
  const highlights=p.highlights ?? p.details.slice(0,3).map((detail,index)=>({value:String(index+1).padStart(2,'0'),label:detail}));
  feature.innerHTML=`<div class="feature-top"><span class="feature-number">${String(projectIndex+1).padStart(2,'0')}</span><span class="feature-kicker">${p.n.split('/')[1].trim()}</span></div><h3>${p.title}</h3><p>${p.intro}</p><div class="metric-row">${highlights.slice(0,3).map(highlight=>`<div class="metric"><b>${highlight.value}</b><small>${highlight.label}</small></div>`).join('')}</div><button class="detail-link" data-open="${key}">Open engineering case study ↗</button>`;
  if(!reduceMotion.matches) {
    // The selected original project panel comes into focus as a 3D coverflow card.
    motionTweens.push(gsap.fromTo(feature,
      {rotationY:-16,rotationX:4,scale:.93,opacity:.72},
      {rotationY:-4,rotationX:0,scale:1,opacity:1,duration:.7,
       ease:'power3.out',clearProps:'rotationY,rotationX,scale,opacity'}));
    const nodes = Array.from(feature.querySelectorAll<HTMLElement>('.feature-top,.project-feature h3,.project-feature p,.metric-row,.detail-link'));
    motionTweens.push(gsap.fromTo(nodes,{opacity:0,y:24,z:-40},{
      opacity:1,y:0,z:0,duration:.6,stagger:.07,ease:'power3.out',clearProps:'transform,opacity'
    }));
  }
  const detailButton=qs<HTMLButtonElement>('#projectFeature [data-open]');
  listen(detailButton,'click',()=>showProjectDetails(key));
}
qsa('.project-row').forEach(button=>listen(button,'click',()=>{
  const key=button.dataset.project;
  if(key)selectProject(key);
}));
qsa('[data-cert]').forEach(button=>listen(button,'click',()=>{
  const key=button.dataset.cert;
  if(!key)return;
  const credential=certs[key];
  if(!credential)return;
  const proof=credential.certificate
    ? `<div class="credential-proof"><img src="${credential.certificate}" alt="${credential.title} certificate" loading="eager" /><a class="credential-proof-link" href="${credential.certificate}" target="_blank" rel="noreferrer">Open full certificate image ↗</a></div>`
    : `<div class="credential-proof credential-proof-badge"><img src="${credential.badge}" alt="${credential.title} badge" loading="eager" /><div><strong>Badge image available</strong><p>A separate certificate scan is not currently stored in this repository. The original badge asset is shown instead.</p></div></div>`;
  openModal(`CREDENTIAL ARCHIVE · ${credential.year}`,credential.title,`<div class="credential-modal-head"><img class="credential-modal-badge" src="${credential.badge}" alt="${credential.issuer} badge" /><div><span class="credential-issuer">${credential.issuer}</span><span class="credential-year">ISSUED / ${credential.year}</span></div></div><h3>Credential overview</h3><p>${credential.description}</p>${proof}`);
}));
byId('replayBtn').onclick=()=>{entered=false;introStarted=false;clearIntroTimers();site.classList.remove('ready');intro.classList.remove('hidden','off');showIntroStage(0);startIntro()};
listen<SubmitEvent>(byId('contactForm'),'submit',e=>{e.preventDefault();const f=e.currentTarget as HTMLFormElement;const name=(f.elements.namedItem('name') as HTMLInputElement).value.trim(),email=(f.elements.namedItem('email') as HTMLInputElement).value.trim(),reason=(f.elements.namedItem('reason') as HTMLSelectElement).value,msg=(f.elements.namedItem('message') as HTMLTextAreaElement).value.trim();if(!name||!email||!msg){byId('formStatus').textContent='Please complete the required fields.';return}let subject=encodeURIComponent(`Portfolio contact: ${reason}`);let body=encodeURIComponent(`Name: ${name}\nEmail: ${email}\nReason: ${reason}\n\n${msg}`);byId('formStatus').textContent='Your email app should open with the message pre-filled. Nothing is stored on this demo site.';window.location.href=`mailto:poolatejesh2006@gmail.com?subject=${subject}&body=${body}`});
panels.forEach((p,n)=>p.setAttribute('aria-hidden',String(n!==0)));byId<HTMLButtonElement>('prevBtn').disabled=true;byId<HTMLButtonElement>('nextBtn').disabled=false;


    return () => {
      motionTweens.forEach((tween) => tween.kill());
      cleanups.forEach((cleanup) => cleanup());
      activeTimers.forEach((id) => window.clearTimeout(id));
      activeTimers.clear();
      if(navigationReleaseTimer!==null)window.clearTimeout(navigationReleaseTimer);
      document.body.classList.remove('portfolio-v2-active');
    };
  }, []);

  return <div className="ptv2-root" ref={rootRef}><div id="intro" aria-label="Three-stage full-screen CRT opening animation">
  <div className="intro-stage glitch-stage active" data-stage="0" aria-label="Full-screen television static">
    <div className="full-glitch"></div><div className="glitch-band"></div><div className="glitch-vignette"></div>
    <div className="glitch-status"><span>NO SIGNAL</span><b>▮</b></div>
    <div className="stage-index">TRANSMISSION 01 / 03</div>
  </div>
  <div className="intro-stage signal-stage" data-stage="1" aria-label="Signal found and identity confirmed">
    <div className="stage-kicker">TRANSMISSION 02 / IDENTITY MATCH</div>
    <div className="hero-tv signal-tv">
      <div className="tv-speaker"></div><div className="tv-screen"><div className="screen-noise"></div><div className="screen-lines"></div>
        <div className="tv-message"><span className="message-bright">SIGNAL FOUND <i>▮</i></span><span>IDENTITY: <strong>POOLA TEJESH</strong></span><span>LOADING ENGINEERING JOURNEY...</span><span className="loading-track"><i></i></span></div>
      </div><div className="tv-controls"><i></i><i></i><i></i></div><div className="tv-reflection"></div>
    </div>
    <div className="stage-caption">IDENTITY CONFIRMED <span>·</span> ENGINEERING JOURNEY LOADING</div>
    <div className="stage-index">TRANSMISSION 02 / 03</div>
  </div>
  <div className="intro-stage welcome-stage" data-stage="2" aria-label="System online welcome screen">
    <div className="stage-kicker">TRANSMISSION 03 / SYSTEM ONLINE</div>
    <div className="hero-tv welcome-tv">
      <div className="tv-speaker"></div><div className="tv-screen"><div className="screen-noise low"></div><div className="screen-lines"></div>
        <div className="welcome-message"><span className="message-bright">SYSTEM ONLINE</span><strong>PT</strong><span>WELCOME TO MY WORLD</span><small>AI / ML ENGINEER · GENERATIVE AI · AI SYSTEMS</small></div>
      </div><div className="tv-controls"><i></i><i></i><i></i></div><div className="tv-reflection"></div>
    </div>
    <div className="stage-caption">A PERSONAL ENGINEERING JOURNEY <span>·</span> READY TO EXPLORE</div>
    <div className="stage-index">TRANSMISSION 03 / 03</div>
    <button className="enter-portfolio" id="enterBtn">ENTER PORTFOLIO <span>↗</span></button>
  </div>
  <button className="skip-intro" id="skipBtn">SKIP INTRO ↗</button>
  <div className="intro-progress" aria-hidden="true"><span id="introProgress"></span></div>
</div>
<div id="site" aria-label="Poola Tejesh portfolio">
  <header className="topbar"><div className="brand"><span className="brand-mark">PT</span> POOLA TEJESH</div><div className="top-meta">AI/ML ENGINEER &nbsp; | &nbsp; GENERATIVE AI &nbsp; | &nbsp; AI SYSTEMS</div><div className="header-tools">
    <a className="nav-btn utility-link" href="/Tejesh_Poola_AI_ENGG.pdf" target="_blank" rel="noreferrer" aria-label="Open résumé">↓ <span className="utility-label">RÉSUMÉ</span></a>
    <a className="nav-btn utility-link" href="/booking" aria-label="Schedule a conversation">↗ <span className="utility-label">BOOK A MEETING</span></a>
    <button className="nav-btn utility-link" id="replayBtn" type="button" title="Replay television intro" aria-label="Replay television intro">↺ <span className="utility-label">REPLAY INTRO</span></button>
  </div></header>
  <nav className="mainnav" aria-label="Portfolio sections" id="mainnav">
    <button className="nav-btn active" data-go="0"><span>01</span> INTRO</button>
    <button className="nav-btn" data-go="1"><span>02</span> JOURNEY</button>
    <button className="nav-btn" data-go="2"><span>03</span> SKILLS</button>
    <button className="nav-btn" data-go="3"><span>04</span> PROJECTS</button>
    <button className="nav-btn" data-go="4"><span>05</span> CERTIFICATIONS</button>
    <button className="nav-btn" data-go="5"><span>06</span> SOCIALS</button>
    <button className="nav-btn" data-go="6"><span>07</span> CONNECT</button>
  </nav>
  <main className="viewport" id="viewport" aria-label="Horizontal portfolio journey">
    <div className="track" id="track">
      
      <section className="panel active" data-title="Introduction"><div className="panel-inner hero-grid">
        <div><div className="eyebrow">01 / THE SIGNAL IS LIVE</div><h1 className="hero-name"><span>POOLA</span><span>TEJESH</span></h1><div className="roleline">AI/ML ENGINEER &nbsp;|&nbsp; GENERATIVE AI &nbsp;|&nbsp; AI SYSTEMS</div><p className="hero-quote">I build intelligent systems that move beyond notebooks and become useful, reliable products.</p><p className="bodycopy">Curious by nature. Engineering-minded by choice. I care about what happens after a model works: retrieval quality, security, performance, and the experience of the person using it.</p><div className="actions"><button className="btn" data-next="1">Explore my journey ↗</button><button className="btn alt" data-open="introStory">Why I chose AI</button><a className="btn alt" href="/Tejesh_Poola_AI_ENGG.pdf" target="_blank" rel="noreferrer">View résumé ↗</a></div></div>
        <div className="hero-art" aria-label="Abstract AI system illustration"><div className="orbital"></div><div className="orbital o2"></div><div className="ai-core"><strong>AI</strong></div><div className="float-card fc1"><b>RAG</b>Grounded answers</div><div className="float-card fc2"><b>ML</b>Learning from data</div><div className="float-card fc3"><b>LLMs</b>Adaptable intelligence</div><div className="float-card fc4"><b>Cloud</b>Built to ship</div><i className="orbit-node on1"></i><i className="orbit-node on2"></i></div>
      </div></section>
      
      <section className="panel" data-title="My Journey"><div className="panel-inner"><div className="section-head"><div><div className="eyebrow">02 / THE PERSON BEHIND THE SYSTEMS</div><h2 className="section-title">Not a straight line.<br /><em>A constant build.</em></h2></div><div className="mono">Past → Present → Next</div></div><div className="story-layout"><div className="timeline">
        <div className="time-item"><h3>Where I started</h3><p>Computer Science and Data Science gave me a foundation in programming, data and analytical problem-solving. That foundation led me toward machine learning and intelligent applications.</p></div>
        <div className="time-item"><h3>What I explored</h3><p>From classification and NLP to retrieval-augmented generation, fine-tuning and full-stack applications, I kept moving from isolated experiments toward complete systems.</p></div>
        <div className="time-item"><h3>What I do now</h3><p>As a Data Scientist and AI Intern at Rubixe AI Solutions, I work with Python, SQL, machine learning models, dashboards, debugging and data-quality workflows.</p></div>
        <div className="time-item"><h3>Where I am heading</h3><p>My next goal is to become a strong AI Engineer who can architect secure, production-grade AI products and multi-agent systems. In the years ahead, I want to grow into an AI Product Manager who connects technical possibility with real user and business needs.</p></div>
      </div><div className="story-note"><div className="story-author"><img src="/Tejesh_P.png" alt="Poola Tejesh" loading="eager" /><div><span className="mono">THE ENGINEER BEHIND THE SYSTEMS</span><strong>Poola Tejesh</strong></div></div><div className="mono">MY ENGINEERING BELIEF</div><p className="quote">“AI should not just exist in notebooks. It should be engineered into reliable, secure and useful products.”</p><p className="bodycopy">I chose this field because it sits at the intersection of curiosity and practical problem-solving. I enjoy understanding how a system works, finding where it breaks, and making it better.</p><div className="stats"><div className="stat"><b>7.74</b><small>CGPA / 10</small></div><div className="stat"><b>2026</b><small>B.Tech graduate</small></div><div className="stat"><b>Hyderabad</b><small>Based in India</small></div></div><div className="future-vision"><div><span className="vision-label">LONG-TERM TARGET</span><strong>AI Product Manager</strong><p>Shape product vision, understand users, guide AI product strategy and work across engineering, design and business teams.</p></div><div><span className="vision-label">THE LEADER I WANT TO BE</span><strong>A dependable team leader</strong><p>Lead with empathy, communicate clearly, take ownership, mentor others and create a workspace where people can do their best work.</p></div></div></div></div></div></section>
      
      <section className="panel" data-title="Skills"><div className="panel-inner"><div className="section-head"><div><div className="eyebrow">03 / TOOLS WITH A PURPOSE</div><h2 className="section-title">What I use.<br /><em>And why.</em></h2></div><div className="mono">Strength is applied, not claimed.</div></div><div className="skill-grid">
        <article className="skill-card"><div className="n">01 / INTELLIGENCE</div><h3>AI & Machine Learning</h3><p>To turn patterns in data into useful predictions and decisions. My core model-building toolkit.</p><div className="tags"><span className="tag">Python</span><span className="tag">PyTorch</span><span className="tag">Scikit-learn</span><span className="tag">Transformers</span><span className="tag">BERT</span></div></article>
        <article className="skill-card"><div className="n">02 / GENERATIVE</div><h3>LLMs & RAG</h3><p>To build grounded knowledge systems, improve retrieval and adapt language models efficiently.</p><div className="tags"><span className="tag">RAG</span><span className="tag">LangChain</span><span className="tag">FAISS</span><span className="tag">LoRA</span><span className="tag">PEFT</span></div></article>
        <article className="skill-card"><div className="n">03 / APPLICATIONS</div><h3>Backend & Web</h3><p>To turn AI capability into accessible products, APIs and secure user experiences.</p><div className="tags"><span className="tag">FastAPI</span><span className="tag">React</span><span className="tag">Node.js</span><span className="tag">REST</span><span className="tag">JWT</span></div></article>
        <article className="skill-card"><div className="n">04 / INFRASTRUCTURE</div><h3>Cloud & DevOps</h3><p>To package, deploy and operate applications with repeatable environments and cloud services.</p><div className="tags"><span className="tag">AWS</span><span className="tag">Azure</span><span className="tag">Docker</span><span className="tag">Git</span><span className="tag">Render</span></div></article>
        <article className="skill-card"><div className="n">05 / DATA</div><h3>Data Engineering</h3><p>To prepare, validate and query reliable data before it reaches an analytical or AI workflow.</p><div className="tags"><span className="tag">SQL</span><span className="tag">PostgreSQL</span><span className="tag">MongoDB</span><span className="tag">Pandas</span><span className="tag">ETL</span></div></article>
        <article className="skill-card"><div className="n">06 / INSIGHT</div><h3>Analytics & Visuals</h3><p>To communicate patterns and help stakeholders make decisions with clear, useful reporting.</p><div className="tags"><span className="tag">Power BI</span><span className="tag">Tableau</span><span className="tag">Excel</span><span className="tag">Matplotlib</span></div></article>
      </div></div></section>
      
      <section className="panel" data-title="Projects"><div className="panel-inner"><div className="section-head"><div><div className="eyebrow">04 / PROOF OF WORK</div><h2 className="section-title">Ideas become<br /><em>systems.</em></h2></div><div className="mono">Select a project to inspect</div></div><div className="project-layout"><div className="project-list" id="projectList">
        <button className="project-row selected" data-project="synapse"><span><small>01 / FLAGSHIP</small><strong>SYNAPSE</strong></span><span className="arrow">↗</span></button>
        <button className="project-row" data-project="agents"><span><small>02 / MULTI-AGENT</small><strong>28-Agent Organisation</strong></span><span className="arrow">↗</span></button>
        <button className="project-row" data-project="neuralretail"><span><small>03 / APPLIED ML</small><strong>NeuralRetail Recommendation Engine</strong></span><span className="arrow">↗</span></button>
        <button className="project-row" data-project="task"><span><small>04 / FULL-STACK</small><strong>Team Task Manager</strong></span><span className="arrow">↗</span></button>
        <button className="project-row" data-project="bert"><span><small>05 / NLP</small><strong>BERT Sentiment</strong></span><span className="arrow">↗</span></button>
      </div><div className="project-feature" id="projectFeature" data-watermark="SYNAPSE"><div className="feature-top"><span className="feature-number">01</span><span className="feature-kicker">ENTERPRISE AI / RAG</span></div><h3>SYNAPSE</h3><p>An enterprise knowledge platform designed to retrieve relevant evidence, respect access permissions and generate grounded responses.</p><div className="metric-row"><div className="metric"><b>9,760</b><small>Indexed chunks</small></div><div className="metric"><b>142 ms</b><small>End-to-end latency</small></div><div className="metric"><b>60%</b><small>GPU memory reduction</small></div></div><button className="detail-link" data-open="synapse">Open engineering case study ↗</button></div></div></div></section>
      
      <section className="panel" data-title="Certifications"><div className="panel-inner"><div className="section-head"><div><div className="eyebrow">05 / THE LEARNING NEVER STOPS</div><h2 className="section-title">Credentials are<br /><em>milestones.</em></h2></div><div className="mono">Nine credentials · Select to view the record</div></div>
      <div className="cert-grid">
        <button className="cert" data-cert="awsml"><span className="cert-badge"><img src="/badges/aws-certified-machine-learning-engineer-associate.png" alt="AWS Machine Learning Engineer badge" loading="lazy" /></span><span className="issuer">Amazon Web Services · 2025</span><strong>AWS Certified Machine Learning Engineer – Associate</strong><small>Certificate scan on file · View credential ↗</small></button>
        <button className="cert" data-cert="awsaip"><span className="cert-badge"><img src="/badges/aws-certified-ai-practitioner.png" alt="AWS AI Practitioner badge" loading="lazy" /></span><span className="issuer">Amazon Web Services · 2025</span><strong>AWS Certified AI Practitioner</strong><small>Certificate scan on file · View credential ↗</small></button>
        <button className="cert" data-cert="awscp"><span className="cert-badge"><img src="/badges/aws-certified-cloud-practitioner.png" alt="AWS Cloud Practitioner badge" loading="lazy" /></span><span className="issuer">Amazon Web Services · 2025</span><strong>AWS Certified Cloud Practitioner</strong><small>Certificate scan on file · View credential ↗</small></button>
        <button className="cert" data-cert="sapgen"><span className="cert-badge"><img src="/badges/sap-gen-ai-developer.png" alt="SAP Generative AI Developer badge" loading="lazy" /></span><span className="issuer">SAP · 2026</span><strong>SAP Certified - SAP Generative AI Developer</strong><small>Certificate scan on file · View credential ↗</small></button>
        <button className="cert" data-cert="azure"><span className="cert-badge"><img src="/badges/microsoft.svg" alt="Microsoft credential mark" loading="lazy" /></span><span className="issuer">Microsoft · 2026</span><strong>Azure AI Apps and Agents Developer Associate</strong><small>Certificate scan on file · View credential ↗</small></button>
        <button className="cert" data-cert="iabac"><span className="cert-badge"><img src="/badges/iabac.png" alt="IABAC badge" loading="lazy" /></span><span className="issuer">IABAC · 2026</span><strong>Data Science Foundation</strong><small>Certificate scan on file · View credential ↗</small></button>
        <button className="cert" data-cert="google"><span className="cert-badge"><img src="/badges/google-data-analytics-professional-certificate-v-3.png" alt="Google Data Analytics badge" loading="lazy" /></span><span className="issuer">Google · 2026</span><strong>Google Data Analytics Professional</strong><small>Certificate scan on file · View credential ↗</small></button>
        <button className="cert" data-cert="sapana"><span className="cert-badge"><img src="/badges/sap-certified-data-analyst-sap-analytics-cloud.png" alt="SAP Analytics Cloud badge" loading="lazy" /></span><span className="issuer">SAP · 2026</span><strong>SAP Certified Data Analyst</strong><small>Certificate scan on file · View credential ↗</small></button>
        <button className="cert" data-cert="pearson"><span className="cert-badge"><img src="/badges/pearson-mepro-level-10-expert.png" alt="Pearson MePro Level 10 Expert badge" loading="lazy" /></span><span className="issuer">Pearson · 2024</span><strong>Pearson MePro Level 10 Expert</strong><small>Badge image on file · View credential ↗</small></button>
      </div>
      <aside className="credential-learning"><span className="status">IN PROGRESS</span><div><strong>DP-800 preparation</strong><p>SQL AI Engineer learning goal · Planned exam date: 31 December 2026. This is shown separately and is not counted as an earned credential.</p></div></aside>
      <p className="footer-note">The badge and certificate images shown here are the original assets stored in this GitHub repository. Pearson has a badge image but no separate certificate scan in the repository.</p></div></section>
      
      <section className="panel" data-title="Social Presence"><div className="panel-inner social-layout"><div><div className="eyebrow">06 / FIND ME AROUND THE WEB</div><h2 className="section-title">Stay in the<br /><em>conversation.</em></h2><p className="bodycopy">I share my work, experiments and professional journey across these spaces. Connect, explore the code, or start a conversation.</p><div className="mono" style={{"marginTop":"25px"}}>HYDERABAD, INDIA · OPEN TO MEANINGFUL CONNECTIONS</div></div><div className="social-cards"><a className="social-card" href="https://www.linkedin.com/in/poola-tejesh/" target="_blank" rel="noreferrer"><b>in</b><span>LinkedIn · Professional network</span><div className="arrow">↗</div></a><a className="social-card" href="https://github.com/Tejesh135" target="_blank" rel="noreferrer"><b>⌘</b><span>GitHub · Code & experiments</span><div className="arrow">↗</div></a><a className="social-card" href="mailto:poolatejesh2006@gmail.com"><b>@</b><span>Email · Direct contact</span><div className="arrow">↗</div></a><a className="social-card" href="https://portfolio1-tywd.vercel.app/" target="_blank" rel="noreferrer"><b>PT.</b><span>Current portfolio</span><div className="arrow">↗</div></a></div></div></section>
      
      <section className="panel" data-title="Connect"><div className="panel-inner contact-layout"><div><div className="eyebrow">07 / THE NEXT THING STARTS HERE</div><h2 className="display" style={{"fontSize":"clamp(48px,7vw,96px)"}}>GOOD IDEAS<br />START WITH<br /><em>A CONVERSATION.</em></h2><p className="lead">I'm interested in building meaningful technology with people who enjoy solving difficult problems.</p><p className="bodycopy">AI/ML Engineering · Generative AI · LLM Systems · Technical Collaboration · Open Source</p><div className="actions"><a className="btn" href="mailto:poolatejesh2006@gmail.com">Email me ↗</a><a className="btn alt" href="https://www.linkedin.com/in/poola-tejesh/" target="_blank" rel="noreferrer">Connect on LinkedIn</a><a className="btn alt" href="/booking">Schedule a conversation ↗</a><a className="btn alt" href="/interview">Try the AI interview ↗</a></div><p className="footer-note">poolatejesh2006@gmail.com · Hyderabad, India</p></div><form className="contact-card" id="contactForm"><div className="mono" style={{"marginBottom":"18px"}}>SEND A NOTE · OPENS YOUR EMAIL APP</div><div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" placeholder="Name" required /></div><div className="field"><label htmlFor="email">Your email</label><input id="email" name="email" type="email" placeholder="you@example.com" required /></div><div className="field"><label htmlFor="reason">Reason for reaching out</label><select id="reason" name="reason"><option>AI/ML Engineering opportunity</option><option>Generative AI collaboration</option><option>Technical discussion</option><option>Open-source / research</option><option>Other</option></select></div><div className="field"><label htmlFor="message">Your message</label><textarea id="message" name="message" placeholder="Tell me what you have in mind..." required></textarea></div><button className="btn" type="submit">Prepare email ↗</button><p className="footer-note" id="formStatus">This prototype uses an email fallback; no information is stored or sent to a server.</p></form></div></section>
    </div>
  </main>
  <footer className="bottom-ui"><div className="progress-wrap"><span id="counter">01 / 07</span><div className="progress-track"><div className="progress-fill" id="progressFill"></div></div><span id="sectionLabel">INTRODUCTION</span></div><div className="controls"><button className="circle-btn" id="prevBtn" aria-label="Previous section">←</button><button className="circle-btn" id="nextBtn" aria-label="Next section">→</button></div></footer>
</div>
<div id="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div className="modal-box"><button className="modal-close" id="modalClose" aria-label="Close">×</button><div className="modal-meta" id="modalMeta">CASE STUDY</div><h2 id="modalTitle">Project detail</h2><div id="modalBody"></div></div></div></div>;
}
