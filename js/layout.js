/* Equal-width masonry cards: three columns on desktop/tablet and two on phones. */
function masonryConfig(viewportWidth){
  if(viewportWidth<=767)return {columns:2,gap:12};
  return {columns:3,gap:viewportWidth<=1024?16:20};
}
function scheduleMasonry(container){
  if(!container||container.dataset.masonryScheduled)return;
  container.dataset.masonryScheduled="1";
  requestAnimationFrame(function(){
    container.dataset.masonryScheduled="";
    layoutMasonry(container);
  });
}
function layoutMasonry(container){
  if(!container)return;
  var width=container.getBoundingClientRect().width;
  if(width<1)return;
  var viewport=window.innerWidth||document.documentElement.clientWidth;
  var config=masonryConfig(viewport),columns=config.columns,gap=config.gap;
  var cards=Array.prototype.slice.call(container.querySelectorAll(":scope > .feed-card"));
  var community=container.querySelector(":scope > .feed-community");
  var cardWidth=(width-gap*(columns-1))/columns;
  var bottoms=new Array(columns).fill(0);

  container.style.setProperty("display","block","important");
  container.style.setProperty("position","relative","important");
  container.style.height="auto";

  /* Apply final widths first, then measure all cards at the same column width. */
  cards.forEach(function(card){
    card.style.setProperty("position","absolute","important");
    card.style.setProperty("box-sizing","border-box","important");
    card.style.setProperty("width",cardWidth+"px","important");
    card.style.setProperty("height","auto","important");
    card.style.setProperty("left","0px","important");
    card.style.setProperty("top","0px","important");
    card.style.gridColumn="auto";
  });
  var heights=cards.map(function(card){return Math.ceil(card.getBoundingClientRect().height)});
  cards.forEach(function(card,index){
    var column=0;
    for(var i=1;i<columns;i++)if(bottoms[i]<bottoms[column])column=i;
    card.style.setProperty("left",(column*(cardWidth+gap))+"px","important");
    card.style.setProperty("top",bottoms[column]+"px","important");
    bottoms[column]+=heights[index]+gap;
  });
  var cardsHeight=cards.length?Math.max.apply(null,bottoms)-gap:0;
  if(community){
    community.style.setProperty("position","absolute","important");
    community.style.setProperty("left","0px","important");
    community.style.setProperty("top",(cardsHeight?cardsHeight+gap:0)+"px","important");
    community.style.setProperty("width","100%","important");
    var communityHeight=Math.ceil(community.getBoundingClientRect().height);
    container.style.height=(cardsHeight+(cardsHeight?gap:0)+communityHeight)+"px";
  }else container.style.height=cardsHeight+"px";

  if(!container.dataset.masonryResizeBound){
    container.dataset.masonryResizeBound="1";
    window.addEventListener("resize",function(){scheduleMasonry(container)},{passive:true});
  }
  if(!container._masonryResizeObserver&&window.ResizeObserver){
    container._masonryObservedWidth=width;
    container._masonryResizeObserver=new ResizeObserver(function(entries){
      var nextWidth=entries[0].contentRect.width;
      if(nextWidth>0&&Math.abs(nextWidth-container._masonryObservedWidth)>.5){
        container._masonryObservedWidth=nextWidth;
        scheduleMasonry(container);
      }
    });
    container._masonryResizeObserver.observe(container);
  }
  if(!container.dataset.masonryFontBound&&document.fonts&&document.fonts.ready){
    container.dataset.masonryFontBound="1";
    document.fonts.ready.then(function(){scheduleMasonry(container)});
  }
}
