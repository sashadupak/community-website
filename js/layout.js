/* Masonry card sizing: large article cards are consistently 7.5% wider. */
function masonryConfig(viewportWidth){
  if(viewportWidth<=767)return {columns:2,gap:12,articleScale:1.075};
  if(viewportWidth<=900)return {columns:2,gap:16,articleScale:1.075};
  return {columns:3,gap:viewportWidth<=1024?16:20,articleScale:1.075};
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
  var baseWidth=(width-gap*(columns-1))/columns;
  var placed=[];
  var cardsHeight=0;
  container.style.display="block";
  container.style.position="relative";

  function findFreeTop(x,cardWidth,cardHeight){
    var top=0;
    while(true){
      var collision=null;
      for(var i=0;i<placed.length;i++){
        var rect=placed[i];
        var horizontalOverlap=x<rect.x+rect.width+gap&&x+cardWidth+gap>rect.x;
        var verticalOverlap=top<rect.y+rect.height+gap&&top+cardHeight+gap>rect.y;
        if(horizontalOverlap&&verticalOverlap){
          if(!collision||rect.y+rect.height<collision.y+collision.height)collision=rect;
        }
      }
      if(!collision)return top;
      top=collision.y+collision.height+gap;
    }
  }

  cards.forEach(function(card){
    var cardWidth=Math.min(width,baseWidth*(card.classList.contains("s-large")?config.articleScale:1));
    card.style.setProperty("position","absolute","important");
    card.style.setProperty("width",cardWidth+"px","important");
    card.style.left="0px";
    card.style.top="0px";
    card.style.gridColumn="auto";
    var cardHeight=card.getBoundingClientRect().height;
    var maxLeft=Math.max(0,width-cardWidth);
    var candidateXs=[0];
    for(var column=1;column<columns;column++)candidateXs.push(Math.min(column*(baseWidth+gap),maxLeft));
    candidateXs.push(maxLeft);
    candidateXs=candidateXs.filter(function(x,index,list){return list.indexOf(x)===index});

    var bestX=candidateXs[0],bestY=findFreeTop(bestX,cardWidth,cardHeight);
    candidateXs.slice(1).forEach(function(x){
      var y=findFreeTop(x,cardWidth,cardHeight);
      if(y<bestY){bestX=x;bestY=y}
    });
    card.style.left=bestX+"px";
    card.style.top=bestY+"px";
    placed.push({x:bestX,y:bestY,width:cardWidth,height:cardHeight});
    cardsHeight=Math.max(cardsHeight,bestY+cardHeight);
  });

  if(community){
    community.style.position="absolute";
    community.style.left="0";
    community.style.top=(cardsHeight?cardsHeight+gap:0)+"px";
    community.style.width="100%";
    var communityHeight=community.getBoundingClientRect().height;
    container.style.height=(cardsHeight+(cardsHeight?gap:0)+communityHeight)+"px";
  }else container.style.height=cardsHeight+"px";
  if(!container.dataset.masonryResizeBound){
    container.dataset.masonryResizeBound="1";
    window.addEventListener("resize",function(){scheduleMasonry(container)},{passive:true});
  }
  if(!container.dataset.masonryFontBound&&document.fonts&&document.fonts.ready){
    container.dataset.masonryFontBound="1";
    document.fonts.ready.then(function(){scheduleMasonry(container)});
  }
}
