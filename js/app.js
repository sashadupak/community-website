(function(){
var $=function(i){return document.getElementById(i)},PS=window.POSTS,CS=window.CASES,ov=$("ov"),mod=$("mod"),cur="home",sy={},lastF=null;
var currentMaterialSlug="",materialEntry=false;
var M=["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
function dt(s){var d=new Date(s+"T00:00:00");return d.getDate()+" "+M[d.getMonth()]+" "+d.getFullYear()}
function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function attr(s){return esc(s).replace(/\"/g,"&quot;").replace(/'/g,"&#39;")}
function assetPath(s){if(!s)return "";s=String(s).trim();if(/^(https?:|data:|\/)/i.test(s)||s.indexOf("../")===0||s.indexOf("content/")===0||s.indexOf("assets/")===0)return s;return "content/"+s}
function imgDims(x){var w=Number(x&&x.cover_width),h=Number(x&&x.cover_height);return w>0&&h>0?' width="'+w+'" height="'+h+'"':''}
function activateDeferredImages(root){root.querySelectorAll("img[data-src]").forEach(function(img){img.src=img.getAttribute("data-src");img.removeAttribute("data-src")})}
function watchOptionalImages(root){root.querySelectorAll("img[data-optional-image]").forEach(function(img){if(img.dataset.optionalBound)return;img.dataset.optionalBound="1";img.addEventListener("error",function(){var f=img.closest("figure");if(f){f.remove();return}var g=img.closest(".optional-gallery");if(g){img.remove();if(!g.querySelector("img"))g.remove();return}var i=img.closest(".logo-item");if(i){var m=i.closest(".mq");i.remove();if(m&&!m.querySelector(".logo-item"))m.remove();return}var x=img.closest(".optional-image-group");if(x)x.remove();else img.remove()},{once:true});if(img.complete&&img.naturalWidth===0)img.dispatchEvent(new Event("error"))})}
// Последний слот ленты отдан блоку сообщества: исключается самый старый обычный материал.
var feedPosts=PS.slice(),omit=feedPosts.length-1;
while(omit>=0&&(feedPosts[omit].featured||feedPosts[omit].slug=="hackathon-product-start"))omit--;
if(omit>=0)feedPosts.splice(omit,1);
function tg(p){return p.fmt||p.topic?'<div class="tags">'+(p.fmt?'<span class="tag">'+esc(p.fmt)+'</span>':'')+(p.topic?'<span class="tag t">'+esc(p.topic)+'</span>':'')+'</div>':''}
function excerpt(body,size){var box=document.createElement("div");box.innerHTML=body||"";var node=box.querySelector("p")||box;var full=(node.textContent||"").replace(/\s+/g," ").trim();if(!full)return "";var limit=size==="large"?220:(size==="medium"?150:92),text=full,shortened=full.length>limit;if(shortened)text=full.slice(0,limit).replace(/\s+\S*$/g,"").trim();return '<p class="feed-excerpt">'+esc(text)+(shortened?'…':'')+'</p>'}
function card(p){return '<button class="card feed-card s-'+p.size+(p.accent?' ac':'')+'" data-size="'+attr(p.size)+'" data-post="'+attr(p.slug)+'" data-from="materials"><h3 class="serif">'+esc(p.title)+'</h3>'+tg(p)+excerpt(p.body,p.size)+'</button>'}
$("feed").innerHTML=feedPosts.map(card).join("")+ '<section class="card wide feed-community join"><div><h3 class="serif">Присоединяйтесь к сообществу</h3><p>Разборы проектов, анонсы событий, и другие полезные материалы</p></div><div class="jo"><a class="tg" href="https://t.me/ai_business_spb"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#27A7E7"/><path d="M5.400 11.800 17.200 7.200c.5-.2 1 .1.800.9l-2 9.500c-.1.700-.6.900-1.100.6l-3-2.200-1.500 1.400c-.2.200-.3.300-.6.300l.2-3.100 5.600-5c.2-.2 0-.3-.4-.1l-6.900 4.400-3-.9c-.6-.2-.6-.6.100-.9z" fill="#fff"/></svg>@ai_business_spb</a></div></section>';
scheduleMasonry($("feed"));
// главная
var feat=PS.filter(function(p){return p.featured})[0]||PS[0],lead=$("lead");lead.classList.toggle("lead-article",feat.size=="large");lead.dataset.post=feat.slug;lead.innerHTML=(feat.cover?'<img class="lead-cover" data-optional-image src="'+attr(assetPath(feat.cover))+'"'+imgDims(feat)+' alt="">':'')+'<h3 class="serif">'+esc(feat.title)+'</h3>'+tg(feat)+'<span class="cta">Читать →</span>';
$("brief").innerHTML=PS.filter(function(p){return p!==feat}).slice(0,6).map(function(p){return '<li><button data-post="'+attr(p.slug)+'" data-from="home"><span>'+esc(p.title)+'</span></button></li>'}).join("");
$("ev").innerHTML=PS.filter(function(p){return p.kind=="event"}).slice(0,5).map(function(p){return '<button data-post="'+attr(p.slug)+'" data-from="home"><time>'+dt(p.event_date||p.date)+'</time><span>'+esc(p.title)+'</span><span>→</span></button>'}).join("");
// кейсы хакатона
$("cases").innerHTML=CS.map(function(c){return '<button class="tile case-card" data-case="'+attr(c.slug)+'">'+(c.logo?'<span class="case-logo optional-image-group"><img data-optional-image src="'+attr(assetPath(c.logo))+'" alt="Логотип '+attr(c.company)+'" loading="lazy"></span>':'')+'<h3 class="serif">'+esc(c.title)+'</h3><p>'+esc(c.summary)+'</p>'+c.tags.map(function(t){return '<span class="tag">'+esc(t)+'</span> '}).join("")+'</button>'}).join("");
// Masonry packs equal-width cards into the shortest column while preserving source order.
// оверлей
function show(html,header){lastF=document.activeElement;mod.innerHTML='<div class="modal-header">'+(header||'<div class="modal-header-left"></div><span class="modal-header-spacer"></span>')+'<button class="x" aria-label="Закрыть">×</button></div>'+html;watchOptionalImages(mod);ov.classList.add("on");document.body.style.overflow="hidden";mod.querySelector(".x").focus()}
function pic(c,alt,owner){return c?'<img class="cv" data-optional-image src="'+attr(assetPath(c))+'"'+imgDims(owner)+' alt="'+attr(alt||"")+'" loading="lazy">':''}
function articleBody(p){var box=document.createElement("div");box.innerHTML=p.body||"";if(!p.inline_images)box.querySelectorAll(".article-image").forEach(function(image){image.remove()});return box.innerHTML}
function materialUrl(slug){var url=new URL(location.origin+location.pathname);url.searchParams.set("material",slug);url.hash=location.hash;return url.href}
function copyMaterialUrl(slug,button){var url=materialUrl(slug),label=button.textContent;
function copied(){button.textContent="Скопировано";window.setTimeout(function(){button.textContent=label},1800)}
function fallback(){var input=document.createElement("textarea");input.value=url;input.setAttribute("readonly","");input.style.position="fixed";input.style.left="-9999px";document.body.appendChild(input);input.select();var ok=false;try{ok=document.execCommand("copy")}catch(ignore){}input.remove();if(ok)copied();else window.prompt("Скопируйте ссылку на материал:",url)}
if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(url).then(copied,fallback);else fallback()}
function canonicalMaterialSlug(slug){return slug=="mebel-perm"?"mebel-consultant-01":slug}
function openP(slug,from,fromHistory){slug=canonicalMaterialSlug(slug);var p=PS.filter(function(x){return x.slug==slug})[0];if(!p)return;
if(currentMaterialSlug==slug&&ov.classList.contains("on"))return;
if(fromHistory!==false){history.pushState({material:slug},"",materialUrl(slug));materialEntry=true}else materialEntry=false;
currentMaterialSlug=slug;
var title='<h2 class="serif">'+esc(p.title)+'</h2>',tags=tg(p),heading=p.slug=="hackathon-product-start"?title+tags:tags+title;
var header='<div class="modal-header-left">'+(from=="home"?'<button class="back" data-back>← Назад</button>':'')+'</div><div class="modal-tools"><span class="dt">'+dt(p.date)+'</span><button class="share-btn" type="button" data-share="'+attr(p.slug)+'">Поделиться</button></div>';
show(pic(p.cover,p.title,p)+heading+'<div class="body article-body">'+articleBody(p)+'</div>'+(p.author?'<p class="k">Автор: '+esc(p.author)+'</p>':''),header)}
function openC(slug){var c=CS.filter(function(x){return x.slug==slug})[0];if(!c)return;
var logo=c.logo?'<span class="case-logo optional-image-group"><img data-optional-image src="'+attr(assetPath(c.logo))+'" alt="Логотип '+attr(c.company)+'" loading="lazy"></span>':'';
var photo=c.cover?'<figure class="case-detail-photo"><img data-optional-image src="'+attr(assetPath(c.cover))+'"'+imgDims(c)+' alt="Фото кейса '+attr(c.company)+'" loading="lazy"><figcaption>Презентация разработанного решения по кейсу компании на хакатоне.</figcaption></figure>':'';
show(logo+'<h2 class="serif">'+esc(c.title)+'</h2><div class="tags">'+c.tags.map(function(t){return '<span class="tag">'+esc(t)+'</span>'}).join("")+'</div><div class="body">'+c.body+'</div>'+photo)}
function closeP(skipAddress){if(!ov.classList.contains("on"))return;
var url=new URL(location.href);
if(!skipAddress&&url.searchParams.has("material")){if(materialEntry){materialEntry=false;history.back()}else{url.searchParams.delete("material");history.replaceState(history.state,"",url.href)}}
materialEntry=false;currentMaterialSlug="";ov.classList.remove("on");document.body.style.overflow="";if(lastF)lastF.focus()}
function syncMaterial(){var url=new URL(location.href),slug=url.searchParams.get("material");if(slug){var canonical=canonicalMaterialSlug(slug);if(canonical!=slug){url.searchParams.set("material",canonical);history.replaceState(history.state,"",url.href);slug=canonical}openP(slug,location.hash=="#materials"?"materials":"home",false)}else if(ov.classList.contains("on"))closeP(true)}
document.addEventListener("click",function(e){var share=e.target.closest("[data-share]");if(share){e.preventDefault();e.stopPropagation();copyMaterialUrl(share.dataset.share,share);return}
var c=e.target.closest("[data-post]");if(c)return openP(c.dataset.post,c.dataset.from);
c=e.target.closest("[data-case]");if(c)return openC(c.dataset.case);
if(e.target==ov||e.target.closest(".x")||e.target.closest("[data-back]"))closeP()});
document.addEventListener("keydown",function(e){if(!ov.classList.contains("on"))return;
if(e.key=="Escape")closeP();if(e.key=="Tab"){var f=mod.querySelectorAll("button,a"),a=f[0],z=f[f.length-1];
if(e.shiftKey&&document.activeElement==a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement==z){e.preventDefault();a.focus()}}});
var ty=0;ov.addEventListener("touchstart",function(e){ty=e.touches[0].clientY});
ov.addEventListener("touchend",function(e){if(e.changedTouches[0].clientY-ty>120&&ov.scrollTop<5)closeP()});
// страницы
function route(){var h=location.hash.slice(1),pg=(h=="materials"||h=="programs")?h:"home";
sy[cur]=window.scrollY;cur=pg;
document.querySelectorAll(".pg").forEach(function(e){e.classList.toggle("on",e.id==pg)});
document.querySelectorAll("nav a").forEach(function(a){a.classList.toggle("on",a.dataset.p==(pg=="programs"?"home":pg))});
if(pg=="materials")layoutMasonry($("feed"));
window.scrollTo(0,pg==="programs"?0:(sy[pg]||0));syncMaterial()}
activateDeferredImages(document);
watchOptionalImages(document);
window.addEventListener("hashchange",route);window.addEventListener("popstate",syncMaterial);route();
})();
