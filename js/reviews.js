(()=> {
  const $=(selector,root=document)=>root.querySelector(selector);
  const config=window.DNS||{};
  const apiBase=typeof config.supabaseUrl==='string'?config.supabaseUrl.replace(/\/+$/,''):'';
  const apiKey=typeof config.supabaseKey==='string'?config.supabaseKey:'';
  const form=$('#rv');
  const list=$('#list');
  const summary=$('#summary');
  const loadStatus=$('#load-status');
  const message=$('#msg');
  const pagination=$('#pagination');
  const postButton=form.querySelector('[type="submit"]');
  const cooldownKey='dns_review_cooldown_until';
  const pageSize=5;
  let currentPage=1;
  let totalCount=0;
  let isLoading=false;
  let reloadQueued=false;
  let scrollAfterLoad=false;
  let isSubmitting=false;
  let cooldownUntil=readCooldown();

  function readCooldown(){
    try{return Number(localStorage.getItem(cooldownKey))||0}
    catch(error){console.warn('Could not read the review cooldown.',error);return 0}
  }

  function rememberCooldown(value){
    cooldownUntil=value;
    try{localStorage.setItem(cooldownKey,String(value))}
    catch(error){console.warn('Could not save the review cooldown.',error)}
    updatePostButton();
  }

  function make(tag,className,text){
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  }

  function apiUrl(params){
    const url=new URL(apiBase+'/rest/v1/reviews');
    Object.entries(params).forEach(([key,value])=>url.searchParams.set(key,String(value)));
    return url;
  }

  async function getCount(rating){
    const params={select:'id',hidden:'eq.false',limit:1};
    if(rating)params.rating=`eq.${rating}`;
    const response=await fetch(apiUrl(params),{
      headers:{apikey:apiKey,Prefer:'count=exact'}
    });
    if(!response.ok){
      const detail=await response.text();
      throw new Error(`Supabase count request failed (${response.status})${detail?`: ${detail}`:''}`);
    }
    const range=response.headers.get('content-range')||'';
    const match=range.match(/\/(\d+)$/);
    if(!match)throw new Error('Supabase did not return an exact review count.');
    return Number(match[1]);
  }

  async function getReviewPage(page){
    const url=apiUrl({
      select:'id,name,rating,comment,created_at',
      hidden:'eq.false',
      order:'created_at.desc',
      limit:pageSize,
      offset:(page-1)*pageSize
    });
    const response=await fetch(url,{
      headers:{apikey:apiKey,Prefer:'count=exact'}
    });
    if(!response.ok){
      const detail=await response.text();
      throw new Error(`Supabase request failed (${response.status})${detail?`: ${detail}`:''}`);
    }
    const range=response.headers.get('content-range')||'';
    const match=range.match(/\/(\d+)$/);
    if(!match)throw new Error('Supabase did not return an exact review count.');
    return{reviews:await response.json(),total:Number(match[1])};
  }

  function updateSummary(counts){
    summary.replaceChildren();
    const total=counts.reduce((sum,count)=>sum+count,0);
    const rated=counts.reduce((sum,count,index)=>sum+count*(index+1),0);
    const score=total?(rated/total).toFixed(1):'—';
    const scoreRow=make('div','summary-score');
    scoreRow.append(make('strong','summary-average',score));
    const details=make('div');
    const roundedScore=total?Math.round(rated/total):0;
    const stars='★'.repeat(roundedScore)+'☆'.repeat(5-roundedScore);
    details.append(make('div','summary-stars',stars),make('p','summary-count',`${total} ${total===1?'review':'reviews'}`));
    scoreRow.append(details);
    summary.append(scoreRow);
    const bars=make('div','rating-bars');
    bars.setAttribute('aria-label','Review breakdown by star rating');
    for(let rating=5;rating>=1;rating--){
      const count=counts[rating-1];
      const row=make('div','rating-row');
      row.append(make('span','',`${rating} star${rating===1?'':'s'}`));
      const track=make('div','rating-track');
      track.setAttribute('role','progressbar');
      track.setAttribute('aria-label',`${rating} star reviews`);
      track.setAttribute('aria-valuemin','0');
      track.setAttribute('aria-valuemax',String(total));
      track.setAttribute('aria-valuenow',String(count));
      const fill=make('div','rating-fill');
      fill.style.width=total?`${(count/total)*100}%`:'0%';
      track.append(fill);
      row.append(track,make('span','',String(count)));
      bars.append(row);
    }
    summary.append(bars);
  }

  function renderReviews(reviews){
    list.replaceChildren();
    if(!reviews.length){
      list.append(make('div','review-empty','No reviews yet. Be the first to share how your DIP N’ STICKS experience was.'));
    }else{
      reviews.forEach(review=>{
        const card=make('article','review-card');
        const head=make('div','review-card-head');
        const nameCharacters=Array.from(String(review.name||''));
        const avatar=make('span',`review-avatar tone-${nameCharacters.reduce((sum,char)=>sum+char.codePointAt(0),0)%5}`,nameCharacters.length?nameCharacters[0].toLocaleUpperCase():'?');
        avatar.setAttribute('aria-hidden','true');
        const identity=make('div','review-identity');
        identity.append(make('h3','',String(review.name)));
        const meta=make('div','review-meta');
        const stars=make('span','review-stars','★'.repeat(Number(review.rating)));
        stars.setAttribute('role','img');
        stars.setAttribute('aria-label',`Rated ${Number(review.rating)} out of 5 stars`);
        const date=make('time','review-date',formatDate(review.created_at));
        date.dateTime=String(review.created_at||'');
        meta.append(stars,date);
        identity.append(meta);
        head.append(avatar,identity);
        card.append(head,make('p','review-text',String(review.comment)));
        list.append(card);
      });
    }
  }

  function renderPagination(){
    pagination.replaceChildren();
    pagination.hidden=totalCount<=pageSize;
    if(pagination.hidden)return;

    const totalPages=Math.ceil(totalCount/pageSize);
    const addControl=(label,page,disabled)=>{
      const button=make('button',`review-page-control${label==='Previous'?' previous':' next'}`,label);
      button.type='button';
      button.disabled=disabled;
      button.dataset.page=String(page);
      button.dataset.action=label==='Previous'?'previous':'next';
      pagination.append(button);
    };
    addControl('Previous',currentPage-1,currentPage===1);

    let pages;
    if(totalPages<=7){
      pages=Array.from({length:totalPages},(_,index)=>index+1);
    }else if(currentPage<=4){
      pages=[1,2,3,4,5,'…',totalPages];
    }else if(currentPage>=totalPages-3){
      pages=[1,'…',totalPages-4,totalPages-3,totalPages-2,totalPages-1,totalPages];
    }else{
      pages=[1,'…',currentPage-1,currentPage,currentPage+1,'…',totalPages];
    }
    pages.forEach(page=>{
      if(page==='…'){
        const dots=make('span','review-page-dots','…');
        dots.setAttribute('aria-hidden','true');
        pagination.append(dots);
        return;
      }
      const button=make('button',`review-page-number${page===currentPage?' is-current':''}`,String(page));
      button.type='button';
      button.dataset.page=String(page);
      button.setAttribute('aria-label',`Go to page ${page}`);
      if(page===currentPage)button.setAttribute('aria-current','page');
      pagination.append(button);
    });
    addControl('Next',currentPage+1,currentPage===totalPages);
  }

  function formatDate(value){
    const date=new Date(value);
    return Number.isNaN(date.getTime())?'Date unavailable':date.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  }

  async function loadReviews({scrollToList=false}={}){
    if(scrollToList)scrollAfterLoad=true;
    if(document.visibilityState!=='visible')return;
    if(isLoading){reloadQueued=true;return}
    isLoading=true;
    pagination.querySelectorAll('button').forEach(button=>button.disabled=true);
    try{
      if(!apiBase||!apiKey)throw new Error('Supabase URL or publishable key is missing from js/config.js.');
      const requestedPage=currentPage;
      const [pageResult,...ratingCounts]=await Promise.all([
        getReviewPage(requestedPage),
        getCount(1),getCount(2),getCount(3),getCount(4),getCount(5)
      ]);
      totalCount=pageResult.total;
      updateSummary(ratingCounts);
      const lastPage=Math.max(1,Math.ceil(totalCount/pageSize));
      let reviews=pageResult.reviews;
      if(currentPage>lastPage){
        currentPage=lastPage;
        scrollAfterLoad=true;
        reviews=(await getReviewPage(currentPage)).reviews;
      }else if(currentPage!==requestedPage){
        reloadQueued=true;
        return;
      }
      renderReviews(reviews);
      renderPagination();
      loadStatus.textContent=totalCount?`Showing page ${currentPage} of ${lastPage}.`:'';
      if(scrollAfterLoad){
        scrollAfterLoad=false;
        list.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
      }
    }catch(error){
      console.error('Unable to load shared reviews.',error);
      if(!list.childElementCount){
        list.replaceChildren(make('div','review-error','Shared reviews could not be loaded. Please try again in a moment.'));
        summary.replaceChildren(make('p','review-error','The review summary could not be loaded.'));
      }
      loadStatus.textContent='Couldn’t refresh shared reviews. Please try again.';
    }finally{
      isLoading=false;
      pagination.querySelectorAll('button').forEach(button=>{
        button.disabled=button.dataset.action==='previous'&&currentPage===1||button.dataset.action==='next'&&currentPage===Math.ceil(totalCount/pageSize);
      });
      if(reloadQueued){
        reloadQueued=false;
        loadReviews();
      }
    }
  }

  function setError(field,text){
    $(`#e-${field}`).textContent=text;
  }

  function charLength(value){return Array.from(value).length}

  function updatePostButton(){
    const remaining=Math.max(0,Math.ceil((cooldownUntil-Date.now())/1000));
    postButton.disabled=isSubmitting||remaining>0;
    postButton.textContent=isSubmitting?'Posting…':remaining?`Wait ${remaining}s`:'Post review';
  }

  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(isSubmitting)return;
    const name=$('#review-name').value.trim();
    const comment=$('#review-comment').value.trim();
    const rating=Number(new FormData(form).get('rating'))||0;
    const website=$('#review-website').value.trim();
    const errors={
      name:charLength(name)<2||charLength(name)>40?'Enter your name (2–40 characters).':'',
      rating:rating<1||rating>5?'Choose a star rating.':'',
      comment:charLength(comment)<5||charLength(comment)>500?'Write 5–500 characters.':''
    };
    Object.entries(errors).forEach(([field,text])=>setError(field,text));
    if(Object.values(errors).some(Boolean))return;
    if(website){
      message.textContent='Unable to post this review.';
      return;
    }
    const remaining=Math.ceil((cooldownUntil-Date.now())/1000);
    if(remaining>0){
      message.textContent=`Please wait ${remaining} seconds before posting another review.`;
      updatePostButton();
      return;
    }
    if(!apiBase||!apiKey){
      message.textContent='Reviews are temporarily unavailable. Please try again later.';
      console.error('Supabase URL or publishable key is missing from js/config.js.');
      return;
    }
    isSubmitting=true;
    updatePostButton();
    message.textContent='Posting your review…';
    try{
      const response=await fetch(apiUrl({}),{
        method:'POST',
        headers:{apikey:apiKey,'Content-Type':'application/json',Prefer:'return=minimal'},
        body:JSON.stringify({name,rating,comment})
      });
      if(!response.ok){
        const detail=await response.text();
        throw new Error(`Supabase insert failed (${response.status})${detail?`: ${detail}`:''}`);
      }
      form.reset();
      rememberCooldown(Date.now()+60000);
      message.textContent='Thanks for sharing your review!';
      currentPage=1;
      await loadReviews({scrollToList:true});
    }catch(error){
      console.error('Unable to post review.',error);
      message.textContent='Your review could not be posted. Please try again.';
    }finally{
      isSubmitting=false;
      updatePostButton();
    }
  });

  pagination.addEventListener('click',event=>{
    const button=event.target.closest('button[data-page]');
    if(!button||button.disabled)return;
    const page=Number(button.dataset.page);
    if(page<1||page===currentPage)return;
    currentPage=page;
    loadReviews({scrollToList:true});
  });

  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible')loadReviews();
  });
  window.addEventListener('storage',event=>{
    if(event.key===cooldownKey){
      cooldownUntil=Number(event.newValue)||0;
      updatePostButton();
    }
  });
  window.setInterval(()=>{
    if(document.visibilityState==='visible')loadReviews();
  },15000);
  window.setInterval(updatePostButton,1000);
  updatePostButton();
  loadReviews();
})();
