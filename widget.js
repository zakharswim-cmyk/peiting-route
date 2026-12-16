(function(){
var ST=[{"n": 1, "t": "Café Central Bistro Bar", "c": [47.796444, 10.922833]}, {"n": 2, "t": "Kriegerdenkmal am Hauptplatz", "c": [47.795917, 10.922444]}, {"n": 3, "t": "Pfarrkirche St. Michael", "c": [47.795861, 10.922083]}, {"n": 4, "t": "Mariengrotte (Lourdes-Grotte)", "c": [47.796694, 10.919167]}, {"n": 5, "t": "Vertriebenenkapelle", "c": [47.797722, 10.9185]}, {"n": 6, "t": "Gumpen Dorfweiher", "c": [47.798222, 10.925694]}, {"n": 7, "t": "Museum im Klösterle", "c": [47.79325, 10.931056]}, {"n": 8, "t": "Eisdiele Pinocchio", "c": [47.795889, 10.921806]}];
var m=location.pathname.match(/station(\d)/),cur=m?+m[1]:0,d=document,map=null,me=null,meM=null,watching=false;
var h=d.createElement("button");h.id="mw-handle";h.setAttribute("aria-label","Karte öffnen");h.innerHTML="🗺️<span>Karte</span>";
var p=d.createElement("div");p.id="mw-panel";
p.innerHTML='<div class="mw-head"><strong>🗺️ Karte</strong><button id="mw-x" aria-label="Schließen">✕</button></div><div id="mw-map"></div><div id="mw-info">Karte wird geladen …</div><div class="mw-btns"><button id="mw-loc">📍 Mein Standort</button><a id="mw-g" target="_blank" rel="noopener">In Google Maps öffnen</a></div>';
d.body.appendChild(h);d.body.appendChild(p);
function rt(s){return "https://www.google.com/maps/dir/?api=1&travelmode=walking&destination="+s.c[0]+","+s.c[1]}
var tgt=ST[cur?cur%8:0];
d.getElementById("mw-g").href=rt(tgt);
d.getElementById("mw-g").textContent="Route zu "+tgt.n+". "+tgt.t+" in Google Maps";
function dist(a,b){var r=Math.PI/180,x=(b[0]-a[0])*r,y=(b[1]-a[1])*r,k=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(y/2)*Math.sin(y/2);return 12742000*Math.asin(Math.sqrt(k))}
function fmt(v){return v<1000?Math.round(v/10)*10+" m":(v/1000).toFixed(1).replace(".",",")+" km"}
function open_(){p.classList.add("open");h.classList.add("hide");ensure()}
function close_(){p.classList.remove("open");h.classList.remove("hide")}
h.onclick=open_;d.getElementById("mw-x").onclick=close_;
function ensure(){
  if(map){setTimeout(function(){map.invalidateSize()},300);return}
  if(window.L){init();return}
  var c=d.createElement("link");c.rel="stylesheet";c.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";d.head.appendChild(c);
  var s=d.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";s.onload=init;
  s.onerror=function(){d.getElementById("mw-info").textContent="Karte konnte nicht geladen werden."};d.head.appendChild(s);
}
function init(){
  map=L.map("mw-map",{zoomControl:false,attributionControl:true});
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);
  var pts=[];
  ST.forEach(function(s){pts.push(s.c);
    L.marker(s.c,{icon:L.divIcon({className:"",html:'<div class="mw-pin'+(s.n===cur?" cur":"")+'">'+s.n+'</div>',iconSize:[30,30]})}).addTo(map)
    .bindPopup('<strong>'+s.n+'. '+s.t+'</strong><br><a href="station'+s.n+'.html">Zur Station</a> · <a href="'+rt(s)+'" target="_blank" rel="noopener">Route</a>');});
  map.fitBounds(pts,{padding:[24,24]});
  setTimeout(function(){map.invalidateSize();map.fitBounds(pts,{padding:[24,24]})},320);
  d.getElementById("mw-info").textContent="Tippe auf eine Nummer für Details.";
  locate();
}
function locate(){
  var i=d.getElementById("mw-info");
  if(!navigator.geolocation){i.textContent="Standort wird von diesem Gerät nicht unterstützt.";return}
  if(!map)return;
  if(watching)return;
  i.textContent="📍 Standort wird ermittelt …";
  watching=true;var first=true;
  navigator.geolocation.watchPosition(function(g){
    me=[g.coords.latitude,g.coords.longitude];
    if(meM)meM.setLatLng(me);else meM=L.circleMarker(me,{radius:9,color:"#fff",weight:3,fillColor:"#e53935",fillOpacity:1}).addTo(map);
    var n=ST.slice().sort(function(a,b){return dist(me,a.c)-dist(me,b.c)})[0];
    i.innerHTML="📍 Nächste Station: <strong>"+n.n+". "+n.t+"</strong> ("+fmt(dist(me,n.c))+")";
    if(first){first=false;var q=ST.map(function(s){return s.c});q.push(me);map.fitBounds(q,{padding:[24,24]})}
  },function(){watching=false;i.textContent="Standort nicht freigegeben – die Karte funktioniert trotzdem."},{enableHighAccuracy:true,maximumAge:10000});
}
d.getElementById("mw-loc").onclick=function(){if(!watching)locate();else if(me&&map)map.setView(me,17)};
var sx=0,sy=0;
d.addEventListener("touchstart",function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
d.addEventListener("touchend",function(e){var dx=e.changedTouches[0].clientX-sx,dy=Math.abs(e.changedTouches[0].clientY-sy);
  if(dy>60)return;
  if(!p.classList.contains("open")&&sx>innerWidth-40&&sy<320&&dx<-40)open_();
  else if(p.classList.contains("open")&&dx>70&&e.target.closest&&!e.target.closest("#mw-map"))close_();},{passive:true});
})();
