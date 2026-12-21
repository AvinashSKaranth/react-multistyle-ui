import{g as pe,s as ve,t as Te,q as xe,a as be,b as we,_ as c,c as at,k as kt,d as _e,l as et,m as De,Z as Se,A as Ce,u as Ee}from"./mermaid.core-Bkh53Giq.js";import{c as Ft,g as $t,d as G,a as Ie}from"./index-KWNNMNVV.js";import{t as Me,m as Ae,a as Fe,l as $e,h as Oe,c as jt,d as qt,e as Le,g as We,i as Ye,j as Ve,k as Pe,n as ze,p as Re,q as Xt,r as Ut,s as Kt,u as Qt,v as Zt}from"./d3-scale-DlYbYB9H.js";function Ne(t){return t}var gt=1,Dt=2,Ct=3,yt=4,Jt=1e-6;function Be(t){return"translate("+t+",0)"}function He(t){return"translate(0,"+t+")"}function Ge(t){return e=>+t(e)}function je(t,e){return e=Math.max(0,t.bandwidth()-e*2)/2,t.round()&&(e=Math.round(e)),i=>+t(i)+e}function qe(){return!this.__axis}function ie(t,e){var i=[],s=null,r=null,k=6,y=6,x=3,I=typeof window<"u"&&window.devicePixelRatio>1?0:.5,E=t===gt||t===yt?-1:1,$=t===yt||t===Dt?"x":"y",L=t===gt||t===Ct?Be:He;function b(w){var P=s??(e.ticks?e.ticks.apply(e,i):e.domain()),W=r??(e.tickFormat?e.tickFormat.apply(e,i):Ne),A=Math.max(k,0)+x,N=e.range(),K=+N[0]+I,B=+N[N.length-1]+I,X=(e.bandwidth?je:Ge)(e.copy(),I),j=w.selection?w.selection():w,F=j.selectAll(".domain").data([null]),g=j.selectAll(".tick").data(P,e).order(),m=g.exit(),O=g.enter().append("g").attr("class","tick"),f=g.select("line"),T=g.select("text");F=F.merge(F.enter().insert("path",".tick").attr("class","domain").attr("stroke","currentColor")),g=g.merge(O),f=f.merge(O.append("line").attr("stroke","currentColor").attr($+"2",E*k)),T=T.merge(O.append("text").attr("fill","currentColor").attr($,E*A).attr("dy",t===gt?"0em":t===Ct?"0.71em":"0.32em")),w!==j&&(F=F.transition(w),g=g.transition(w),f=f.transition(w),T=T.transition(w),m=m.transition(w).attr("opacity",Jt).attr("transform",function(p){return isFinite(p=X(p))?L(p+I):this.getAttribute("transform")}),O.attr("opacity",Jt).attr("transform",function(p){var v=this.parentNode.__axis;return L((v&&isFinite(v=v(p))?v:X(p))+I)})),m.remove(),F.attr("d",t===yt||t===Dt?y?"M"+E*y+","+K+"H"+I+"V"+B+"H"+E*y:"M"+I+","+K+"V"+B:y?"M"+K+","+E*y+"V"+I+"H"+B+"V"+E*y:"M"+K+","+I+"H"+B),g.attr("opacity",1).attr("transform",function(p){return L(X(p)+I)}),f.attr($+"2",E*k),T.attr($,E*A).text(W),j.filter(qe).attr("fill","none").attr("font-size",10).attr("font-family","sans-serif").attr("text-anchor",t===Dt?"start":t===yt?"end":"middle"),j.each(function(){this.__axis=X})}return b.scale=function(w){return arguments.length?(e=w,b):e},b.ticks=function(){return i=Array.from(arguments),b},b.tickArguments=function(w){return arguments.length?(i=w==null?[]:Array.from(w),b):i.slice()},b.tickValues=function(w){return arguments.length?(s=w==null?null:Array.from(w),b):s&&s.slice()},b.tickFormat=function(w){return arguments.length?(r=w,b):r},b.tickSize=function(w){return arguments.length?(k=y=+w,b):k},b.tickSizeInner=function(w){return arguments.length?(k=+w,b):k},b.tickSizeOuter=function(w){return arguments.length?(y=+w,b):y},b.tickPadding=function(w){return arguments.length?(x=+w,b):x},b.offset=function(w){return arguments.length?(I=+w,b):I},b}function Xe(t){return ie(gt,t)}function Ue(t){return ie(Ct,t)}var ne={exports:{}};(function(t,e){(function(i,s){t.exports=s()})(Ft,function(){var i="day";return function(s,r,k){var y=function(E){return E.add(4-E.isoWeekday(),i)},x=r.prototype;x.isoWeekYear=function(){return y(this).year()},x.isoWeek=function(E){if(!this.$utils().u(E))return this.add(7*(E-this.isoWeek()),i);var $,L,b,w,P=y(this),W=($=this.isoWeekYear(),L=this.$u,b=(L?k.utc:k)().year($).startOf("year"),w=4-b.isoWeekday(),b.isoWeekday()>4&&(w+=7),b.add(w,i));return P.diff(W,"week")+1},x.isoWeekday=function(E){return this.$utils().u(E)?this.day()||7:this.day(this.day()%7?E:E-7)};var I=x.startOf;x.startOf=function(E,$){var L=this.$utils(),b=!!L.u($)||$;return L.p(E)==="isoweek"?b?this.date(this.date()-(this.isoWeekday()-1)).startOf("day"):this.date(this.date()-1-(this.isoWeekday()-1)+7).endOf("day"):I.bind(this)(E,$)}}})})(ne);var Ke=ne.exports;const Qe=$t(Ke);var re={exports:{}};(function(t,e){(function(i,s){t.exports=s()})(Ft,function(){return function(i,s){var r=s.prototype,k=r.format;r.format=function(y){var x=this,I=this.$locale();if(!this.isValid())return k.bind(this)(y);var E=this.$utils(),$=(y||"YYYY-MM-DDTHH:mm:ssZ").replace(/\[([^\]]+)]|Q|wo|ww|w|WW|W|zzz|z|gggg|GGGG|Do|X|x|k{1,2}|S/g,function(L){switch(L){case"Q":return Math.ceil((x.$M+1)/3);case"Do":return I.ordinal(x.$D);case"gggg":return x.weekYear();case"GGGG":return x.isoWeekYear();case"wo":return I.ordinal(x.week(),"W");case"w":case"ww":return E.s(x.week(),L==="w"?1:2,"0");case"W":case"WW":return E.s(x.isoWeek(),L==="W"?1:2,"0");case"k":case"kk":return E.s(String(x.$H===0?24:x.$H),L==="k"?1:2,"0");case"X":return Math.floor(x.$d.getTime()/1e3);case"x":return x.$d.getTime();case"z":return"["+x.offsetName()+"]";case"zzz":return"["+x.offsetName("long")+"]";default:return L}});return k.bind(this)($)}}})})(re);var Ze=re.exports;const Je=$t(Ze);var ae={exports:{}};(function(t,e){(function(i,s){t.exports=s()})(Ft,function(){var i,s,r=1e3,k=6e4,y=36e5,x=864e5,I=31536e6,E=2628e6,$=/^(-|\+)?P(?:([-+]?[0-9,.]*)Y)?(?:([-+]?[0-9,.]*)M)?(?:([-+]?[0-9,.]*)W)?(?:([-+]?[0-9,.]*)D)?(?:T(?:([-+]?[0-9,.]*)H)?(?:([-+]?[0-9,.]*)M)?(?:([-+]?[0-9,.]*)S)?)?$/,L=/\[([^\]]+)]|YYYY|YY|Y|M{1,2}|D{1,2}|H{1,2}|m{1,2}|s{1,2}|SSS/g,b={years:I,months:E,days:x,hours:y,minutes:k,seconds:r,milliseconds:1,weeks:6048e5},w=function(F){return F instanceof X},P=function(F,g,m){return new X(F,m,g.$l)},W=function(F){return s.p(F)+"s"},A=function(F){return F<0},N=function(F){return A(F)?Math.ceil(F):Math.floor(F)},K=function(F){return Math.abs(F)},B=function(F,g){return F?A(F)?{negative:!0,format:""+K(F)+g}:{negative:!1,format:""+F+g}:{negative:!1,format:""}},X=function(){function F(m,O,f){var T=this;if(this.$d={},this.$l=f,m===void 0&&(this.$ms=0,this.parseFromMilliseconds()),O)return P(m*b[W(O)],this);if(typeof m=="number")return this.$ms=m,this.parseFromMilliseconds(),this;if(typeof m=="object")return Object.keys(m).forEach(function(a){T.$d[W(a)]=m[a]}),this.calMilliseconds(),this;if(typeof m=="string"){var p=m.match($);if(p){var v=p.slice(2).map(function(a){return a!=null?Number(a):0});return this.$d.years=v[0],this.$d.months=v[1],this.$d.weeks=v[2],this.$d.days=v[3],this.$d.hours=v[4],this.$d.minutes=v[5],this.$d.seconds=v[6],this.calMilliseconds(),this}}return this}var g=F.prototype;return g.calMilliseconds=function(){var m=this;this.$ms=Object.keys(this.$d).reduce(function(O,f){return O+(m.$d[f]||0)*b[f]},0)},g.parseFromMilliseconds=function(){var m=this.$ms;this.$d.years=N(m/I),m%=I,this.$d.months=N(m/E),m%=E,this.$d.days=N(m/x),m%=x,this.$d.hours=N(m/y),m%=y,this.$d.minutes=N(m/k),m%=k,this.$d.seconds=N(m/r),m%=r,this.$d.milliseconds=m},g.toISOString=function(){var m=B(this.$d.years,"Y"),O=B(this.$d.months,"M"),f=+this.$d.days||0;this.$d.weeks&&(f+=7*this.$d.weeks);var T=B(f,"D"),p=B(this.$d.hours,"H"),v=B(this.$d.minutes,"M"),a=this.$d.seconds||0;this.$d.milliseconds&&(a+=this.$d.milliseconds/1e3,a=Math.round(1e3*a)/1e3);var d=B(a,"S"),h=m.negative||O.negative||T.negative||p.negative||v.negative||d.negative,u=p.format||v.format||d.format?"T":"",C=(h?"-":"")+"P"+m.format+O.format+T.format+u+p.format+v.format+d.format;return C==="P"||C==="-P"?"P0D":C},g.toJSON=function(){return this.toISOString()},g.format=function(m){var O=m||"YYYY-MM-DDTHH:mm:ss",f={Y:this.$d.years,YY:s.s(this.$d.years,2,"0"),YYYY:s.s(this.$d.years,4,"0"),M:this.$d.months,MM:s.s(this.$d.months,2,"0"),D:this.$d.days,DD:s.s(this.$d.days,2,"0"),H:this.$d.hours,HH:s.s(this.$d.hours,2,"0"),m:this.$d.minutes,mm:s.s(this.$d.minutes,2,"0"),s:this.$d.seconds,ss:s.s(this.$d.seconds,2,"0"),SSS:s.s(this.$d.milliseconds,3,"0")};return O.replace(L,function(T,p){return p||String(f[T])})},g.as=function(m){return this.$ms/b[W(m)]},g.get=function(m){var O=this.$ms,f=W(m);return f==="milliseconds"?O%=1e3:O=f==="weeks"?N(O/b[f]):this.$d[f],O||0},g.add=function(m,O,f){var T;return T=O?m*b[W(O)]:w(m)?m.$ms:P(m,this).$ms,P(this.$ms+T*(f?-1:1),this)},g.subtract=function(m,O){return this.add(m,O,!0)},g.locale=function(m){var O=this.clone();return O.$l=m,O},g.clone=function(){return P(this.$ms,this)},g.humanize=function(m){return i().add(this.$ms,"ms").locale(this.$l).fromNow(!m)},g.valueOf=function(){return this.asMilliseconds()},g.milliseconds=function(){return this.get("milliseconds")},g.asMilliseconds=function(){return this.as("milliseconds")},g.seconds=function(){return this.get("seconds")},g.asSeconds=function(){return this.as("seconds")},g.minutes=function(){return this.get("minutes")},g.asMinutes=function(){return this.as("minutes")},g.hours=function(){return this.get("hours")},g.asHours=function(){return this.as("hours")},g.days=function(){return this.get("days")},g.asDays=function(){return this.as("days")},g.weeks=function(){return this.get("weeks")},g.asWeeks=function(){return this.as("weeks")},g.months=function(){return this.get("months")},g.asMonths=function(){return this.as("months")},g.years=function(){return this.get("years")},g.asYears=function(){return this.as("years")},F}(),j=function(F,g,m){return F.add(g.years()*m,"y").add(g.months()*m,"M").add(g.days()*m,"d").add(g.hours()*m,"h").add(g.minutes()*m,"m").add(g.seconds()*m,"s").add(g.milliseconds()*m,"ms")};return function(F,g,m){i=m,s=m().$utils(),m.duration=function(T,p){var v=m.locale();return P(T,{$l:v},p)},m.isDuration=w;var O=g.prototype.add,f=g.prototype.subtract;g.prototype.add=function(T,p){return w(T)?j(this,T,1):O.bind(this)(T,p)},g.prototype.subtract=function(T,p){return w(T)?j(this,T,-1):f.bind(this)(T,p)}}})})(ae);var ts=ae.exports;const es=$t(ts);var Et=function(){var t=c(function(v,a,d,h){for(d=d||{},h=v.length;h--;d[v[h]]=a);return d},"o"),e=[6,8,10,12,13,14,15,16,17,18,20,21,22,23,24,25,26,27,28,29,30,31,33,35,36,38,40],i=[1,26],s=[1,27],r=[1,28],k=[1,29],y=[1,30],x=[1,31],I=[1,32],E=[1,33],$=[1,34],L=[1,9],b=[1,10],w=[1,11],P=[1,12],W=[1,13],A=[1,14],N=[1,15],K=[1,16],B=[1,19],X=[1,20],j=[1,21],F=[1,22],g=[1,23],m=[1,25],O=[1,35],f={trace:c(function(){},"trace"),yy:{},symbols_:{error:2,start:3,gantt:4,document:5,EOF:6,line:7,SPACE:8,statement:9,NL:10,weekday:11,weekday_monday:12,weekday_tuesday:13,weekday_wednesday:14,weekday_thursday:15,weekday_friday:16,weekday_saturday:17,weekday_sunday:18,weekend:19,weekend_friday:20,weekend_saturday:21,dateFormat:22,inclusiveEndDates:23,topAxis:24,axisFormat:25,tickInterval:26,excludes:27,includes:28,todayMarker:29,title:30,acc_title:31,acc_title_value:32,acc_descr:33,acc_descr_value:34,acc_descr_multiline_value:35,section:36,clickStatement:37,taskTxt:38,taskData:39,click:40,callbackname:41,callbackargs:42,href:43,clickStatementDebug:44,$accept:0,$end:1},terminals_:{2:"error",4:"gantt",6:"EOF",8:"SPACE",10:"NL",12:"weekday_monday",13:"weekday_tuesday",14:"weekday_wednesday",15:"weekday_thursday",16:"weekday_friday",17:"weekday_saturday",18:"weekday_sunday",20:"weekend_friday",21:"weekend_saturday",22:"dateFormat",23:"inclusiveEndDates",24:"topAxis",25:"axisFormat",26:"tickInterval",27:"excludes",28:"includes",29:"todayMarker",30:"title",31:"acc_title",32:"acc_title_value",33:"acc_descr",34:"acc_descr_value",35:"acc_descr_multiline_value",36:"section",38:"taskTxt",39:"taskData",40:"click",41:"callbackname",42:"callbackargs",43:"href"},productions_:[0,[3,3],[5,0],[5,2],[7,2],[7,1],[7,1],[7,1],[11,1],[11,1],[11,1],[11,1],[11,1],[11,1],[11,1],[19,1],[19,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,2],[9,2],[9,1],[9,1],[9,1],[9,2],[37,2],[37,3],[37,3],[37,4],[37,3],[37,4],[37,2],[44,2],[44,3],[44,3],[44,4],[44,3],[44,4],[44,2]],performAction:c(function(a,d,h,u,C,n,M){var l=n.length-1;switch(C){case 1:return n[l-1];case 2:this.$=[];break;case 3:n[l-1].push(n[l]),this.$=n[l-1];break;case 4:case 5:this.$=n[l];break;case 6:case 7:this.$=[];break;case 8:u.setWeekday("monday");break;case 9:u.setWeekday("tuesday");break;case 10:u.setWeekday("wednesday");break;case 11:u.setWeekday("thursday");break;case 12:u.setWeekday("friday");break;case 13:u.setWeekday("saturday");break;case 14:u.setWeekday("sunday");break;case 15:u.setWeekend("friday");break;case 16:u.setWeekend("saturday");break;case 17:u.setDateFormat(n[l].substr(11)),this.$=n[l].substr(11);break;case 18:u.enableInclusiveEndDates(),this.$=n[l].substr(18);break;case 19:u.TopAxis(),this.$=n[l].substr(8);break;case 20:u.setAxisFormat(n[l].substr(11)),this.$=n[l].substr(11);break;case 21:u.setTickInterval(n[l].substr(13)),this.$=n[l].substr(13);break;case 22:u.setExcludes(n[l].substr(9)),this.$=n[l].substr(9);break;case 23:u.setIncludes(n[l].substr(9)),this.$=n[l].substr(9);break;case 24:u.setTodayMarker(n[l].substr(12)),this.$=n[l].substr(12);break;case 27:u.setDiagramTitle(n[l].substr(6)),this.$=n[l].substr(6);break;case 28:this.$=n[l].trim(),u.setAccTitle(this.$);break;case 29:case 30:this.$=n[l].trim(),u.setAccDescription(this.$);break;case 31:u.addSection(n[l].substr(8)),this.$=n[l].substr(8);break;case 33:u.addTask(n[l-1],n[l]),this.$="task";break;case 34:this.$=n[l-1],u.setClickEvent(n[l-1],n[l],null);break;case 35:this.$=n[l-2],u.setClickEvent(n[l-2],n[l-1],n[l]);break;case 36:this.$=n[l-2],u.setClickEvent(n[l-2],n[l-1],null),u.setLink(n[l-2],n[l]);break;case 37:this.$=n[l-3],u.setClickEvent(n[l-3],n[l-2],n[l-1]),u.setLink(n[l-3],n[l]);break;case 38:this.$=n[l-2],u.setClickEvent(n[l-2],n[l],null),u.setLink(n[l-2],n[l-1]);break;case 39:this.$=n[l-3],u.setClickEvent(n[l-3],n[l-1],n[l]),u.setLink(n[l-3],n[l-2]);break;case 40:this.$=n[l-1],u.setLink(n[l-1],n[l]);break;case 41:case 47:this.$=n[l-1]+" "+n[l];break;case 42:case 43:case 45:this.$=n[l-2]+" "+n[l-1]+" "+n[l];break;case 44:case 46:this.$=n[l-3]+" "+n[l-2]+" "+n[l-1]+" "+n[l];break}},"anonymous"),table:[{3:1,4:[1,2]},{1:[3]},t(e,[2,2],{5:3}),{6:[1,4],7:5,8:[1,6],9:7,10:[1,8],11:17,12:i,13:s,14:r,15:k,16:y,17:x,18:I,19:18,20:E,21:$,22:L,23:b,24:w,25:P,26:W,27:A,28:N,29:K,30:B,31:X,33:j,35:F,36:g,37:24,38:m,40:O},t(e,[2,7],{1:[2,1]}),t(e,[2,3]),{9:36,11:17,12:i,13:s,14:r,15:k,16:y,17:x,18:I,19:18,20:E,21:$,22:L,23:b,24:w,25:P,26:W,27:A,28:N,29:K,30:B,31:X,33:j,35:F,36:g,37:24,38:m,40:O},t(e,[2,5]),t(e,[2,6]),t(e,[2,17]),t(e,[2,18]),t(e,[2,19]),t(e,[2,20]),t(e,[2,21]),t(e,[2,22]),t(e,[2,23]),t(e,[2,24]),t(e,[2,25]),t(e,[2,26]),t(e,[2,27]),{32:[1,37]},{34:[1,38]},t(e,[2,30]),t(e,[2,31]),t(e,[2,32]),{39:[1,39]},t(e,[2,8]),t(e,[2,9]),t(e,[2,10]),t(e,[2,11]),t(e,[2,12]),t(e,[2,13]),t(e,[2,14]),t(e,[2,15]),t(e,[2,16]),{41:[1,40],43:[1,41]},t(e,[2,4]),t(e,[2,28]),t(e,[2,29]),t(e,[2,33]),t(e,[2,34],{42:[1,42],43:[1,43]}),t(e,[2,40],{41:[1,44]}),t(e,[2,35],{43:[1,45]}),t(e,[2,36]),t(e,[2,38],{42:[1,46]}),t(e,[2,37]),t(e,[2,39])],defaultActions:{},parseError:c(function(a,d){if(d.recoverable)this.trace(a);else{var h=new Error(a);throw h.hash=d,h}},"parseError"),parse:c(function(a){var d=this,h=[0],u=[],C=[null],n=[],M=this.table,l="",H=0,o=0,_=2,D=1,Y=n.slice.call(arguments,1),S=Object.create(this.lexer),z={yy:{}};for(var V in this.yy)Object.prototype.hasOwnProperty.call(this.yy,V)&&(z.yy[V]=this.yy[V]);S.setInput(a,z.yy),z.yy.lexer=S,z.yy.parser=this,typeof S.yylloc>"u"&&(S.yylloc={});var dt=S.yylloc;n.push(dt);var bt=S.options&&S.options.ranges;typeof z.yy.parseError=="function"?this.parseError=z.yy.parseError:this.parseError=Object.getPrototypeOf(this).parseError;function ge(U){h.length=h.length-2*U,C.length=C.length-U,n.length=n.length-U}c(ge,"popStack");function Ht(){var U;return U=u.pop()||S.lex()||D,typeof U!="number"&&(U instanceof Array&&(u=U,U=u.pop()),U=d.symbols_[U]||U),U}c(Ht,"lex");for(var q,st,Q,wt,nt={},ht,J,Gt,mt;;){if(st=h[h.length-1],this.defaultActions[st]?Q=this.defaultActions[st]:((q===null||typeof q>"u")&&(q=Ht()),Q=M[st]&&M[st][q]),typeof Q>"u"||!Q.length||!Q[0]){var _t="";mt=[];for(ht in M[st])this.terminals_[ht]&&ht>_&&mt.push("'"+this.terminals_[ht]+"'");S.showPosition?_t="Parse error on line "+(H+1)+`:
`+S.showPosition()+`
Expecting `+mt.join(", ")+", got '"+(this.terminals_[q]||q)+"'":_t="Parse error on line "+(H+1)+": Unexpected "+(q==D?"end of input":"'"+(this.terminals_[q]||q)+"'"),this.parseError(_t,{text:S.match,token:this.terminals_[q]||q,line:S.yylineno,loc:dt,expected:mt})}if(Q[0]instanceof Array&&Q.length>1)throw new Error("Parse Error: multiple actions possible at state: "+st+", token: "+q);switch(Q[0]){case 1:h.push(q),C.push(S.yytext),n.push(S.yylloc),h.push(Q[1]),q=null,o=S.yyleng,l=S.yytext,H=S.yylineno,dt=S.yylloc;break;case 2:if(J=this.productions_[Q[1]][1],nt.$=C[C.length-J],nt._$={first_line:n[n.length-(J||1)].first_line,last_line:n[n.length-1].last_line,first_column:n[n.length-(J||1)].first_column,last_column:n[n.length-1].last_column},bt&&(nt._$.range=[n[n.length-(J||1)].range[0],n[n.length-1].range[1]]),wt=this.performAction.apply(nt,[l,o,H,z.yy,Q[1],C,n].concat(Y)),typeof wt<"u")return wt;J&&(h=h.slice(0,-1*J*2),C=C.slice(0,-1*J),n=n.slice(0,-1*J)),h.push(this.productions_[Q[1]][0]),C.push(nt.$),n.push(nt._$),Gt=M[h[h.length-2]][h[h.length-1]],h.push(Gt);break;case 3:return!0}}return!0},"parse")},T=function(){var v={EOF:1,parseError:c(function(d,h){if(this.yy.parser)this.yy.parser.parseError(d,h);else throw new Error(d)},"parseError"),setInput:c(function(a,d){return this.yy=d||this.yy||{},this._input=a,this._more=this._backtrack=this.done=!1,this.yylineno=this.yyleng=0,this.yytext=this.matched=this.match="",this.conditionStack=["INITIAL"],this.yylloc={first_line:1,first_column:0,last_line:1,last_column:0},this.options.ranges&&(this.yylloc.range=[0,0]),this.offset=0,this},"setInput"),input:c(function(){var a=this._input[0];this.yytext+=a,this.yyleng++,this.offset++,this.match+=a,this.matched+=a;var d=a.match(/(?:\r\n?|\n).*/g);return d?(this.yylineno++,this.yylloc.last_line++):this.yylloc.last_column++,this.options.ranges&&this.yylloc.range[1]++,this._input=this._input.slice(1),a},"input"),unput:c(function(a){var d=a.length,h=a.split(/(?:\r\n?|\n)/g);this._input=a+this._input,this.yytext=this.yytext.substr(0,this.yytext.length-d),this.offset-=d;var u=this.match.split(/(?:\r\n?|\n)/g);this.match=this.match.substr(0,this.match.length-1),this.matched=this.matched.substr(0,this.matched.length-1),h.length-1&&(this.yylineno-=h.length-1);var C=this.yylloc.range;return this.yylloc={first_line:this.yylloc.first_line,last_line:this.yylineno+1,first_column:this.yylloc.first_column,last_column:h?(h.length===u.length?this.yylloc.first_column:0)+u[u.length-h.length].length-h[0].length:this.yylloc.first_column-d},this.options.ranges&&(this.yylloc.range=[C[0],C[0]+this.yyleng-d]),this.yyleng=this.yytext.length,this},"unput"),more:c(function(){return this._more=!0,this},"more"),reject:c(function(){if(this.options.backtrack_lexer)this._backtrack=!0;else return this.parseError("Lexical error on line "+(this.yylineno+1)+`. You can only invoke reject() in the lexer when the lexer is of the backtracking persuasion (options.backtrack_lexer = true).
`+this.showPosition(),{text:"",token:null,line:this.yylineno});return this},"reject"),less:c(function(a){this.unput(this.match.slice(a))},"less"),pastInput:c(function(){var a=this.matched.substr(0,this.matched.length-this.match.length);return(a.length>20?"...":"")+a.substr(-20).replace(/\n/g,"")},"pastInput"),upcomingInput:c(function(){var a=this.match;return a.length<20&&(a+=this._input.substr(0,20-a.length)),(a.substr(0,20)+(a.length>20?"...":"")).replace(/\n/g,"")},"upcomingInput"),showPosition:c(function(){var a=this.pastInput(),d=new Array(a.length+1).join("-");return a+this.upcomingInput()+`
`+d+"^"},"showPosition"),test_match:c(function(a,d){var h,u,C;if(this.options.backtrack_lexer&&(C={yylineno:this.yylineno,yylloc:{first_line:this.yylloc.first_line,last_line:this.last_line,first_column:this.yylloc.first_column,last_column:this.yylloc.last_column},yytext:this.yytext,match:this.match,matches:this.matches,matched:this.matched,yyleng:this.yyleng,offset:this.offset,_more:this._more,_input:this._input,yy:this.yy,conditionStack:this.conditionStack.slice(0),done:this.done},this.options.ranges&&(C.yylloc.range=this.yylloc.range.slice(0))),u=a[0].match(/(?:\r\n?|\n).*/g),u&&(this.yylineno+=u.length),this.yylloc={first_line:this.yylloc.last_line,last_line:this.yylineno+1,first_column:this.yylloc.last_column,last_column:u?u[u.length-1].length-u[u.length-1].match(/\r?\n?/)[0].length:this.yylloc.last_column+a[0].length},this.yytext+=a[0],this.match+=a[0],this.matches=a,this.yyleng=this.yytext.length,this.options.ranges&&(this.yylloc.range=[this.offset,this.offset+=this.yyleng]),this._more=!1,this._backtrack=!1,this._input=this._input.slice(a[0].length),this.matched+=a[0],h=this.performAction.call(this,this.yy,this,d,this.conditionStack[this.conditionStack.length-1]),this.done&&this._input&&(this.done=!1),h)return h;if(this._backtrack){for(var n in C)this[n]=C[n];return!1}return!1},"test_match"),next:c(function(){if(this.done)return this.EOF;this._input||(this.done=!0);var a,d,h,u;this._more||(this.yytext="",this.match="");for(var C=this._currentRules(),n=0;n<C.length;n++)if(h=this._input.match(this.rules[C[n]]),h&&(!d||h[0].length>d[0].length)){if(d=h,u=n,this.options.backtrack_lexer){if(a=this.test_match(h,C[n]),a!==!1)return a;if(this._backtrack){d=!1;continue}else return!1}else if(!this.options.flex)break}return d?(a=this.test_match(d,C[u]),a!==!1?a:!1):this._input===""?this.EOF:this.parseError("Lexical error on line "+(this.yylineno+1)+`. Unrecognized text.
`+this.showPosition(),{text:"",token:null,line:this.yylineno})},"next"),lex:c(function(){var d=this.next();return d||this.lex()},"lex"),begin:c(function(d){this.conditionStack.push(d)},"begin"),popState:c(function(){var d=this.conditionStack.length-1;return d>0?this.conditionStack.pop():this.conditionStack[0]},"popState"),_currentRules:c(function(){return this.conditionStack.length&&this.conditionStack[this.conditionStack.length-1]?this.conditions[this.conditionStack[this.conditionStack.length-1]].rules:this.conditions.INITIAL.rules},"_currentRules"),topState:c(function(d){return d=this.conditionStack.length-1-Math.abs(d||0),d>=0?this.conditionStack[d]:"INITIAL"},"topState"),pushState:c(function(d){this.begin(d)},"pushState"),stateStackSize:c(function(){return this.conditionStack.length},"stateStackSize"),options:{"case-insensitive":!0},performAction:c(function(d,h,u,C){switch(u){case 0:return this.begin("open_directive"),"open_directive";case 1:return this.begin("acc_title"),31;case 2:return this.popState(),"acc_title_value";case 3:return this.begin("acc_descr"),33;case 4:return this.popState(),"acc_descr_value";case 5:this.begin("acc_descr_multiline");break;case 6:this.popState();break;case 7:return"acc_descr_multiline_value";case 8:break;case 9:break;case 10:break;case 11:return 10;case 12:break;case 13:break;case 14:this.begin("href");break;case 15:this.popState();break;case 16:return 43;case 17:this.begin("callbackname");break;case 18:this.popState();break;case 19:this.popState(),this.begin("callbackargs");break;case 20:return 41;case 21:this.popState();break;case 22:return 42;case 23:this.begin("click");break;case 24:this.popState();break;case 25:return 40;case 26:return 4;case 27:return 22;case 28:return 23;case 29:return 24;case 30:return 25;case 31:return 26;case 32:return 28;case 33:return 27;case 34:return 29;case 35:return 12;case 36:return 13;case 37:return 14;case 38:return 15;case 39:return 16;case 40:return 17;case 41:return 18;case 42:return 20;case 43:return 21;case 44:return"date";case 45:return 30;case 46:return"accDescription";case 47:return 36;case 48:return 38;case 49:return 39;case 50:return":";case 51:return 6;case 52:return"INVALID"}},"anonymous"),rules:[/^(?:%%\{)/i,/^(?:accTitle\s*:\s*)/i,/^(?:(?!\n||)*[^\n]*)/i,/^(?:accDescr\s*:\s*)/i,/^(?:(?!\n||)*[^\n]*)/i,/^(?:accDescr\s*\{\s*)/i,/^(?:[\}])/i,/^(?:[^\}]*)/i,/^(?:%%(?!\{)*[^\n]*)/i,/^(?:[^\}]%%*[^\n]*)/i,/^(?:%%*[^\n]*[\n]*)/i,/^(?:[\n]+)/i,/^(?:\s+)/i,/^(?:%[^\n]*)/i,/^(?:href[\s]+["])/i,/^(?:["])/i,/^(?:[^"]*)/i,/^(?:call[\s]+)/i,/^(?:\([\s]*\))/i,/^(?:\()/i,/^(?:[^(]*)/i,/^(?:\))/i,/^(?:[^)]*)/i,/^(?:click[\s]+)/i,/^(?:[\s\n])/i,/^(?:[^\s\n]*)/i,/^(?:gantt\b)/i,/^(?:dateFormat\s[^#\n;]+)/i,/^(?:inclusiveEndDates\b)/i,/^(?:topAxis\b)/i,/^(?:axisFormat\s[^#\n;]+)/i,/^(?:tickInterval\s[^#\n;]+)/i,/^(?:includes\s[^#\n;]+)/i,/^(?:excludes\s[^#\n;]+)/i,/^(?:todayMarker\s[^\n;]+)/i,/^(?:weekday\s+monday\b)/i,/^(?:weekday\s+tuesday\b)/i,/^(?:weekday\s+wednesday\b)/i,/^(?:weekday\s+thursday\b)/i,/^(?:weekday\s+friday\b)/i,/^(?:weekday\s+saturday\b)/i,/^(?:weekday\s+sunday\b)/i,/^(?:weekend\s+friday\b)/i,/^(?:weekend\s+saturday\b)/i,/^(?:\d\d\d\d-\d\d-\d\d\b)/i,/^(?:title\s[^\n]+)/i,/^(?:accDescription\s[^#\n;]+)/i,/^(?:section\s[^\n]+)/i,/^(?:[^:\n]+)/i,/^(?::[^#\n;]+)/i,/^(?::)/i,/^(?:$)/i,/^(?:.)/i],conditions:{acc_descr_multiline:{rules:[6,7],inclusive:!1},acc_descr:{rules:[4],inclusive:!1},acc_title:{rules:[2],inclusive:!1},callbackargs:{rules:[21,22],inclusive:!1},callbackname:{rules:[18,19,20],inclusive:!1},href:{rules:[15,16],inclusive:!1},click:{rules:[24,25],inclusive:!1},INITIAL:{rules:[0,1,3,5,8,9,10,11,12,13,14,17,23,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52],inclusive:!0}}};return v}();f.lexer=T;function p(){this.yy={}}return c(p,"Parser"),p.prototype=f,f.Parser=p,new p}();Et.parser=Et;var ss=Et;G.extend(Qe);G.extend(Ie);G.extend(Je);var te={friday:5,saturday:6},Z="",Ot="",Lt=void 0,Wt="",ct=[],lt=[],Yt=new Map,Vt=[],Tt=[],ut="",Pt="",oe=["active","done","crit","milestone","vert"],zt=[],rt="",ft=!1,Rt=!1,Nt="sunday",xt="saturday",It=0,is=c(function(){Vt=[],Tt=[],ut="",zt=[],pt=0,At=void 0,vt=void 0,R=[],Z="",Ot="",Pt="",Lt=void 0,Wt="",ct=[],lt=[],ft=!1,Rt=!1,It=0,Yt=new Map,rt="",Ce(),Nt="sunday",xt="saturday"},"clear"),ns=c(function(t){rt=t},"setDiagramId"),rs=c(function(t){Ot=t},"setAxisFormat"),as=c(function(){return Ot},"getAxisFormat"),os=c(function(t){Lt=t},"setTickInterval"),cs=c(function(){return Lt},"getTickInterval"),ls=c(function(t){Wt=t},"setTodayMarker"),us=c(function(){return Wt},"getTodayMarker"),ds=c(function(t){Z=t},"setDateFormat"),fs=c(function(){ft=!0},"enableInclusiveEndDates"),hs=c(function(){return ft},"endDatesAreInclusive"),ms=c(function(){Rt=!0},"enableTopAxis"),ks=c(function(){return Rt},"topAxisEnabled"),ys=c(function(t){Pt=t},"setDisplayMode"),gs=c(function(){return Pt},"getDisplayMode"),ps=c(function(){return Z},"getDateFormat"),ce=c((t,e)=>{const i=e.toLowerCase().split(/[\s,]+/).filter(s=>s!=="");return[...new Set([...t,...i])]},"mergeTokens"),vs=c(function(t){ct=ce(ct,t)},"setIncludes"),Ts=c(function(){return ct},"getIncludes"),xs=c(function(t){lt=ce(lt,t)},"setExcludes"),bs=c(function(){return lt},"getExcludes"),ws=c(function(){return Yt},"getLinks"),_s=c(function(t){ut=t,Vt.push(t)},"addSection"),Ds=c(function(){return Vt},"getSections"),Ss=c(function(){let t=ee();const e=10;let i=0;for(;!t&&i<e;)t=ee(),i++;return Tt=R,Tt},"getTasks"),le=c(function(t,e,i,s){const r=t.format(e.trim()),k=t.format("YYYY-MM-DD");return s.includes(r)||s.includes(k)?!1:i.includes("weekends")&&(t.isoWeekday()===te[xt]||t.isoWeekday()===te[xt]+1)||i.includes(t.format("dddd").toLowerCase())?!0:i.includes(r)||i.includes(k)},"isInvalidDate"),Cs=c(function(t){Nt=t},"setWeekday"),Es=c(function(){return Nt},"getWeekday"),Is=c(function(t){xt=t},"setWeekend"),ue=c(function(t,e,i,s){if(!i.length||t.manualEndTime)return;let r;t.startTime instanceof Date?r=G(t.startTime):r=G(t.startTime,e,!0),r=r.add(1,"d");let k;t.endTime instanceof Date?k=G(t.endTime):k=G(t.endTime,e,!0);const[y,x]=Ms(r,k,e,i,s);t.endTime=y.toDate(),t.renderEndTime=x},"checkTaskDates"),Ms=c(function(t,e,i,s,r){let k=!1,y=null;const x=e.add(1e4,"d");for(;t<=e;){if(k||(y=e.toDate()),k=le(t,i,s,r),k&&(e=e.add(1,"d"),e>x))throw new Error("Failed to find a valid date that was not excluded by `excludes` after 10,000 iterations.");t=t.add(1,"d")}return[e,y]},"fixTaskDates"),de=c(function(t,e){et.warn(`Gantt: the "${t}" statement references unknown task id(s): ${e.join(", ")}. Make sure the referenced tasks exist and declare an id. Milestones need both an id and a duration, e.g. "Milestone :milestone, m1, 2023-01-01, 0d".`)},"warnAboutUnknownTaskIds"),Mt=c(function(t,e,i){if(i=i.trim(),c(x=>{const I=x.trim();return I==="x"||I==="X"},"isTimestampFormat")(e)&&/^\d+$/.test(i))return new Date(Number(i));const k=/^after\s+(?<ids>[\d\w- ]+)/.exec(i);if(k!==null){let x=null;const I=[],E=k.groups.ids.split(" ").filter(L=>L!=="");for(const L of E){const b=it(L);if(b===void 0){I.push(L);continue}(!x||b.endTime>x.endTime)&&(x=b)}if(I.length>0&&de("after",I),x)return x.endTime;const $=new Date;return $.setHours(0,0,0,0),$}let y=G(i,e.trim(),!0);if(y.isValid())return y.toDate();{et.debug("Invalid date:"+i),et.debug("With date format:"+e.trim());const x=new Date(i);if(x===void 0||isNaN(x.getTime())||x.getFullYear()<-1e4||x.getFullYear()>1e4)throw new Error("Invalid date:"+i);return x}},"getStartDate"),fe=c(function(t){const e=/^(\d+(?:\.\d+)?)([Mdhmswy]|ms)$/.exec(t.trim());return e!==null?[Number.parseFloat(e[1]),e[2]]:[NaN,"ms"]},"parseDuration"),he=c(function(t,e,i,s=!1){i=i.trim();const k=/^until\s+(?<ids>[\d\w- ]+)/.exec(i);if(k!==null){let $=null;const L=[],b=k.groups.ids.split(" ").filter(P=>P!=="");for(const P of b){const W=it(P);if(W===void 0){L.push(P);continue}(!$||W.startTime<$.startTime)&&($=W)}if(L.length>0&&de("until",L),$)return $.startTime;const w=new Date;return w.setHours(0,0,0,0),w}let y=G(i,e.trim(),!0);if(y.isValid())return s&&(y=y.add(1,"d")),y.toDate();let x=G(t);const[I,E]=fe(i);if(Number.isNaN(I))et.warn(`Gantt: "${i}" is neither a valid date for the "${e.trim()}" date format nor a valid duration (e.g. "3d"), so it is ignored and the task gets a zero duration. Milestones need a duration too, e.g. "Milestone :milestone, m1, 2023-01-01, 0d".`);else{const $=x.add(I,E);$.isValid()&&(x=$)}return x.toDate()},"getEndDate"),pt=0,ot=c(function(t){return t===void 0?(pt=pt+1,"task"+pt):t},"parseId"),As=c(function(t,e){let i;e.substr(0,1)===":"?i=e.substr(1,e.length):i=e;const s=i.split(","),r={};Bt(s,r,oe);for(let y=0;y<s.length;y++)s[y]=s[y].trim();let k="";switch(s.length){case 1:r.id=ot(),r.startTime=t.endTime,k=s[0];break;case 2:r.id=ot(),r.startTime=Mt(void 0,Z,s[0]),k=s[1];break;case 3:r.id=ot(s[0]),r.startTime=Mt(void 0,Z,s[1]),k=s[2];break}return k&&(r.endTime=he(r.startTime,Z,k,ft),r.manualEndTime=G(k,"YYYY-MM-DD",!0).isValid(),ue(r,Z,lt,ct)),r},"compileData"),Fs=c(function(t,e){let i;e.substr(0,1)===":"?i=e.substr(1,e.length):i=e;const s=i.split(","),r={};Bt(s,r,oe);for(let k=0;k<s.length;k++)s[k]=s[k].trim();switch(s.length){case 1:r.id=ot(),r.startTime={type:"prevTaskEnd",id:t},r.endTime={data:s[0]};break;case 2:r.id=ot(),r.startTime={type:"getStartDate",startData:s[0]},r.endTime={data:s[1]};break;case 3:r.id=ot(s[0]),r.startTime={type:"getStartDate",startData:s[1]},r.endTime={data:s[2]};break}return r},"parseData"),At,vt,R=[],me={},$s=c(function(t,e){const i={section:ut,type:ut,processed:!1,manualEndTime:!1,renderEndTime:null,raw:{data:e},task:t,classes:[]},s=Fs(vt,e);i.raw.startTime=s.startTime,i.raw.endTime=s.endTime,i.id=s.id,i.prevTaskId=vt,i.active=s.active,i.done=s.done,i.crit=s.crit,i.milestone=s.milestone,i.vert=s.vert,i.vert?i.order=-1:(i.order=It,It++);const r=R.push(i);vt=i.id,me[i.id]=r-1},"addTask"),it=c(function(t){const e=me[t];return R[e]},"findTaskById"),Os=c(function(t,e){const i={section:ut,type:ut,description:t,task:t,classes:[]},s=As(At,e);i.startTime=s.startTime,i.endTime=s.endTime,i.id=s.id,i.active=s.active,i.done=s.done,i.crit=s.crit,i.milestone=s.milestone,i.vert=s.vert,At=i,Tt.push(i)},"addTaskOrg"),ee=c(function(){const t=c(function(i){const s=R[i];let r="";switch(R[i].raw.startTime.type){case"prevTaskEnd":{const k=it(s.prevTaskId);s.startTime=k.endTime;break}case"getStartDate":r=Mt(void 0,Z,R[i].raw.startTime.startData),r&&(R[i].startTime=r);break}return R[i].startTime&&(R[i].endTime=he(R[i].startTime,Z,R[i].raw.endTime.data,ft),R[i].endTime&&(R[i].processed=!0,R[i].manualEndTime=G(R[i].raw.endTime.data,"YYYY-MM-DD",!0).isValid(),ue(R[i],Z,lt,ct))),R[i].processed},"compileTask");let e=!0;for(const[i,s]of R.entries())t(i),e=e&&s.processed;return e},"compileTasks"),Ls=c(function(t,e){let i=e;at().securityLevel!=="loose"&&(i=Se(e)),t.split(",").forEach(function(s){it(s)!==void 0&&(ye(s,()=>{window.open(i,"_self")}),Yt.set(s,i))}),ke(t,"clickable")},"setLink"),ke=c(function(t,e){t.split(",").forEach(function(i){let s=it(i);s!==void 0&&s.classes.push(e)})},"setClass"),Ws=c(function(t,e,i){if(at().securityLevel!=="loose"||e===void 0)return;let s=[];if(typeof i=="string"){s=i.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);for(let k=0;k<s.length;k++){let y=s[k].trim();y.startsWith('"')&&y.endsWith('"')&&(y=y.substr(1,y.length-2)),s[k]=y}}s.length===0&&s.push(t),it(t)!==void 0&&ye(t,()=>{Ee.runFunc(e,...s)})},"setClickFun"),ye=c(function(t,e){zt.push(function(){const i=rt?`${rt}-${t}`:t,s=document.querySelector(`[id="${i}"]`);s!==null&&s.addEventListener("click",function(){e()})},function(){const i=rt?`${rt}-${t}`:t,s=document.querySelector(`[id="${i}-text"]`);s!==null&&s.addEventListener("click",function(){e()})})},"pushFun"),Ys=c(function(t,e,i){t.split(",").forEach(function(s){Ws(s,e,i)}),ke(t,"clickable")},"setClickEvent"),Vs=c(function(t){zt.forEach(function(e){e(t)})},"bindFunctions"),Ps={getConfig:c(()=>at().gantt,"getConfig"),clear:is,setDateFormat:ds,getDateFormat:ps,enableInclusiveEndDates:fs,endDatesAreInclusive:hs,enableTopAxis:ms,topAxisEnabled:ks,setAxisFormat:rs,getAxisFormat:as,setTickInterval:os,getTickInterval:cs,setTodayMarker:ls,getTodayMarker:us,setAccTitle:we,getAccTitle:be,setDiagramTitle:xe,getDiagramTitle:Te,setDiagramId:ns,setDisplayMode:ys,getDisplayMode:gs,setAccDescription:ve,getAccDescription:pe,addSection:_s,getSections:Ds,getTasks:Ss,addTask:$s,findTaskById:it,addTaskOrg:Os,setIncludes:vs,getIncludes:Ts,setExcludes:xs,getExcludes:bs,setClickEvent:Ys,setLink:Ls,getLinks:ws,bindFunctions:Vs,parseDuration:fe,isInvalidDate:le,setWeekday:Cs,getWeekday:Es,setWeekend:Is};function Bt(t,e,i){let s=!0;for(;s;)s=!1,i.forEach(function(r){const k="^\\s*"+r+"\\s*$",y=new RegExp(k);t[0].match(y)&&(e[r]=!0,t.shift(1),s=!0)})}c(Bt,"getTaskTags");G.extend(es);var zs=c(function(){et.debug("Something is calling, setConf, remove the call")},"setConf"),se={monday:Re,tuesday:ze,wednesday:Pe,thursday:Ve,friday:Ye,saturday:We,sunday:Le},Rs=c((t,e)=>{let i=[...t].map(()=>-1/0),s=[...t].sort((k,y)=>k.startTime-y.startTime||k.order-y.order),r=0;for(const k of s)for(let y=0;y<i.length;y++)if(k.startTime>=i[y]){i[y]=k.endTime,k.order=y+e,y>r&&(r=y);break}return r},"getMaxIntersections"),tt,St=1e4,Ns=c(function(t,e,i,s){const r=at().gantt;s.db.setDiagramId(e);const k=at().securityLevel;let y;k==="sandbox"&&(y=kt("#i"+e));const x=k==="sandbox"?kt(y.nodes()[0].contentDocument.body):kt("body"),I=k==="sandbox"?y.nodes()[0].contentDocument:document,E=I.getElementById(e);tt=E.parentElement.offsetWidth,tt===void 0&&(tt=1200),r.useWidth!==void 0&&(tt=r.useWidth);const $=s.db.getTasks(),L=$.filter(f=>!f.vert);let b=[];for(const f of L)b.push(f.type);b=O(b);const w={};let P=2*r.topPadding;if(s.db.getDisplayMode()==="compact"||r.displayMode==="compact"){const f={};for(const p of L)f[p.section]===void 0?f[p.section]=[p]:f[p.section].push(p);let T=0;for(const p of Object.keys(f)){const v=Rs(f[p],T)+1;T+=v,P+=v*(r.barHeight+r.barGap),w[p]=v}}else{P+=L.length*(r.barHeight+r.barGap);for(const f of b)w[f]=L.filter(T=>T.type===f).length}E.setAttribute("viewBox","0 0 "+tt+" "+P);const W=x.select(`[id="${e}"]`),A=Me().domain([Ae($,function(f){return f.startTime}),Fe($,function(f){return f.endTime})]).rangeRound([0,tt-r.leftPadding-r.rightPadding]);function N(f,T){const p=f.startTime,v=T.startTime;let a=0;return p>v?a=1:p<v&&(a=-1),a}c(N,"taskCompare"),$.sort(N),K($,tt,P),_e(W,P,tt,r.useMaxWidth),W.append("text").text(s.db.getDiagramTitle()).attr("x",tt/2).attr("y",r.titleTopMargin).attr("class","titleText");function K(f,T,p){const v=r.barHeight,a=v+r.barGap,d=r.topPadding,h=r.leftPadding,u=$e().domain([0,b.length]).range(["#00B9FA","#F95002"]).interpolate(Oe);X(a,d,h,T,p,f,s.db.getExcludes(),s.db.getIncludes()),F(h,d,T,p),B(f,a,d,h,v,u,T),g(a,d),m(h,d,T,p)}c(K,"makeGantt");function B(f,T,p,v,a,d,h){f.sort((o,_)=>o.vert===_.vert?0:o.vert?1:-1);const u=f.filter(o=>!o.vert),n=[...new Set(u.map(o=>o.order))].map(o=>u.find(_=>_.order===o));W.append("g").selectAll("rect").data(n).enter().append("rect").attr("x",0).attr("y",function(o,_){return _=o.order,_*T+p-2}).attr("width",function(){return h-r.rightPadding/2}).attr("height",T).attr("class",function(o){for(const[_,D]of b.entries())if(o.type===D)return"section section"+_%r.numberSectionStyles;return"section section0"}).enter();const M=W.append("g").selectAll("rect").data(f).enter(),l=s.db.getLinks();if(M.append("rect").attr("id",function(o){return e+"-"+o.id}).attr("rx",3).attr("ry",3).attr("x",function(o){return o.milestone?A(o.startTime)+v+.5*(A(o.endTime)-A(o.startTime))-.5*a:A(o.startTime)+v}).attr("y",function(o,_){return _=o.order,o.vert?r.gridLineStartPadding:_*T+p}).attr("width",function(o){return o.milestone?a:o.vert?.08*a:A(o.renderEndTime||o.endTime)-A(o.startTime)}).attr("height",function(o){return o.vert?u.length*(r.barHeight+r.barGap)+r.barHeight*2:a}).attr("transform-origin",function(o,_){return _=o.order,(A(o.startTime)+v+.5*(A(o.endTime)-A(o.startTime))).toString()+"px "+(_*T+p+.5*a).toString()+"px"}).attr("class",function(o){const _="task";let D="";o.classes.length>0&&(D=o.classes.join(" "));let Y=0;for(const[z,V]of b.entries())o.type===V&&(Y=z%r.numberSectionStyles);let S="";return o.active?o.crit?S+=" activeCrit":S=" active":o.done?o.crit?S=" doneCrit":S=" done":o.crit&&(S+=" crit"),S.length===0&&(S=" task"),o.milestone&&(S=" milestone "+S),o.vert&&(S=" vert "+S),S+=Y,S+=" "+D,_+S}),M.append("text").attr("id",function(o){return e+"-"+o.id+"-text"}).text(function(o){return o.task}).attr("font-size",r.fontSize).attr("x",function(o){let _=A(o.startTime),D=A(o.renderEndTime||o.endTime);if(o.milestone&&(_+=.5*(A(o.endTime)-A(o.startTime))-.5*a,D=_+a),o.vert)return A(o.startTime)+v;const Y=this.getBBox().width;return Y>D-_?D+Y+1.5*r.leftPadding>h?_+v-5:D+v+5:(D-_)/2+_+v}).attr("y",function(o,_){return o.vert?r.gridLineStartPadding+u.length*(r.barHeight+r.barGap)+60:(_=o.order,_*T+r.barHeight/2+(r.fontSize/2-2)+p)}).attr("text-height",a).attr("class",function(o){const _=A(o.startTime);let D=A(o.endTime);o.milestone&&(D=_+a);const Y=this.getBBox().width;let S="";o.classes.length>0&&(S=o.classes.join(" "));let z=0;for(const[dt,bt]of b.entries())o.type===bt&&(z=dt%r.numberSectionStyles);let V="";return o.active&&(o.crit?V="activeCritText"+z:V="activeText"+z),o.done?o.crit?V=V+" doneCritText"+z:V=V+" doneText"+z:o.crit&&(V=V+" critText"+z),o.milestone&&(V+=" milestoneText"),o.vert&&(V+=" vertText"),Y>D-_?D+Y+1.5*r.leftPadding>h?S+" taskTextOutsideLeft taskTextOutside"+z+" "+V:S+" taskTextOutsideRight taskTextOutside"+z+" "+V+" width-"+Y:S+" taskText taskText"+z+" "+V+" width-"+Y}),at().securityLevel==="sandbox"){let o;o=kt("#i"+e);const _=o.nodes()[0].contentDocument;M.filter(function(D){return l.has(D.id)}).each(function(D){var Y=_.querySelector("#"+CSS.escape(e+"-"+D.id)),S=_.querySelector("#"+CSS.escape(e+"-"+D.id+"-text"));const z=Y.parentNode;var V=_.createElement("a");V.setAttribute("xlink:href",l.get(D.id)),V.setAttribute("target","_top"),z.appendChild(V),V.appendChild(Y),V.appendChild(S)})}}c(B,"drawRects");function X(f,T,p,v,a,d,h,u){if(h.length===0&&u.length===0)return;let C,n;for(const{startTime:D,endTime:Y}of d)(C===void 0||D<C)&&(C=D),(n===void 0||Y>n)&&(n=Y);if(!C||!n)return;if(G(n).diff(G(C),"year")>5){et.warn("The difference between the min and max time is more than 5 years. This will cause performance issues. Skipping drawing exclude days.");return}const M=s.db.getDateFormat(),l=[];let H=null,o=G(C);for(;o.valueOf()<=n;)s.db.isInvalidDate(o,M,h,u)?H?H.end=o:H={start:o,end:o}:H&&(l.push(H),H=null),o=o.add(1,"d");W.append("g").selectAll("rect").data(l).enter().append("rect").attr("id",D=>e+"-exclude-"+D.start.format("YYYY-MM-DD")).attr("x",D=>A(D.start.startOf("day"))+p).attr("y",r.gridLineStartPadding).attr("width",D=>A(D.end.endOf("day"))-A(D.start.startOf("day"))).attr("height",a-T-r.gridLineStartPadding).attr("transform-origin",function(D,Y){return(A(D.start)+p+.5*(A(D.end)-A(D.start))).toString()+"px "+(Y*f+.5*a).toString()+"px"}).attr("class","exclude-range")}c(X,"drawExcludeDays");function j(f,T,p,v){if(p<=0||f>T)return 1/0;const a=T-f,d=G.duration({[v??"day"]:p}).asMilliseconds();return d<=0?1/0:Math.ceil(a/d)}c(j,"getEstimatedTickCount");function F(f,T,p,v){const a=s.db.getDateFormat(),d=s.db.getAxisFormat();let h;d?h=d:a==="D"?h="%d":h=r.axisFormat??"%Y-%m-%d";let u=Ue(A).tickSize(-v+T+r.gridLineStartPadding).tickFormat(jt(h));const n=/^([1-9]\d*)(millisecond|second|minute|hour|day|week|month)$/.exec(s.db.getTickInterval()||r.tickInterval);if(n!==null){const M=parseInt(n[1],10);if(isNaN(M)||M<=0)et.warn(`Invalid tick interval value: "${n[1]}". Skipping custom tick interval.`);else{const l=n[2],H=s.db.getWeekday()||r.weekday,o=A.domain(),_=o[0],D=o[1],Y=j(_,D,M,l);if(Y>St)et.warn(`The tick interval "${M}${l}" would generate ${Y} ticks, which exceeds the maximum allowed (${St}). This may indicate an invalid date or time range. Skipping custom tick interval.`);else switch(l){case"millisecond":u.ticks(Zt.every(M));break;case"second":u.ticks(Qt.every(M));break;case"minute":u.ticks(Kt.every(M));break;case"hour":u.ticks(Ut.every(M));break;case"day":u.ticks(Xt.every(M));break;case"week":u.ticks(se[H].every(M));break;case"month":u.ticks(qt.every(M));break}}}if(W.append("g").attr("class","grid").attr("transform","translate("+f+", "+(v-50)+")").call(u).selectAll("text").style("text-anchor","middle").attr("fill","#000").attr("stroke","none").attr("font-size",10).attr("dy","1em"),s.db.topAxisEnabled()||r.topAxis){let M=Xe(A).tickSize(-v+T+r.gridLineStartPadding).tickFormat(jt(h));if(n!==null){const l=parseInt(n[1],10);if(isNaN(l)||l<=0)et.warn(`Invalid tick interval value: "${n[1]}". Skipping custom tick interval.`);else{const H=n[2],o=s.db.getWeekday()||r.weekday,_=A.domain(),D=_[0],Y=_[1];if(j(D,Y,l,H)<=St)switch(H){case"millisecond":M.ticks(Zt.every(l));break;case"second":M.ticks(Qt.every(l));break;case"minute":M.ticks(Kt.every(l));break;case"hour":M.ticks(Ut.every(l));break;case"day":M.ticks(Xt.every(l));break;case"week":M.ticks(se[o].every(l));break;case"month":M.ticks(qt.every(l));break}}}W.append("g").attr("class","grid").attr("transform","translate("+f+", "+T+")").call(M).selectAll("text").style("text-anchor","middle").attr("fill","#000").attr("stroke","none").attr("font-size",10)}}c(F,"makeGrid");function g(f,T){let p=0;const v=Object.keys(w).map(a=>[a,w[a]]);W.append("g").selectAll("text").data(v).enter().append(function(a){const d=a[0].split(De.lineBreakRegex),h=-(d.length-1)/2,u=I.createElementNS("http://www.w3.org/2000/svg","text");u.setAttribute("dy",h+"em");for(const[C,n]of d.entries()){const M=I.createElementNS("http://www.w3.org/2000/svg","tspan");M.setAttribute("alignment-baseline","central"),M.setAttribute("x","10"),C>0&&M.setAttribute("dy","1em"),M.textContent=n,u.appendChild(M)}return u}).attr("x",10).attr("y",function(a,d){if(d>0)for(let h=0;h<d;h++)return p+=v[d-1][1],a[1]*f/2+p*f+T;else return a[1]*f/2+T}).attr("font-size",r.sectionFontSize).attr("class",function(a){for(const[d,h]of b.entries())if(a[0]===h)return"sectionTitle sectionTitle"+d%r.numberSectionStyles;return"sectionTitle"})}c(g,"vertLabels");function m(f,T,p,v){const a=s.db.getTodayMarker();if(a==="off")return;const d=W.append("g").attr("class","today"),h=new Date,u=d.append("line");u.attr("x1",A(h)+f).attr("x2",A(h)+f).attr("y1",r.titleTopMargin).attr("y2",v-r.titleTopMargin).attr("class","today"),a!==""&&u.attr("style",a.replace(/,/g,";"))}c(m,"drawToday");function O(f){const T={},p=[];for(let v=0,a=f.length;v<a;++v)Object.prototype.hasOwnProperty.call(T,f[v])||(T[f[v]]=!0,p.push(f[v]));return p}c(O,"checkUnique")},"draw"),Bs={setConf:zs,draw:Ns},Hs=c(t=>`
  .mermaid-main-font {
        font-family: ${t.fontFamily};
  }

  .exclude-range {
    fill: ${t.excludeBkgColor};
  }

  .section {
    stroke: none;
    opacity: 0.2;
  }

  .section0 {
    fill: ${t.sectionBkgColor};
  }

  .section2 {
    fill: ${t.sectionBkgColor2};
  }

  .section1,
  .section3 {
    fill: ${t.altSectionBkgColor};
    opacity: 0.2;
  }

  .sectionTitle0 {
    fill: ${t.titleColor};
  }

  .sectionTitle1 {
    fill: ${t.titleColor};
  }

  .sectionTitle2 {
    fill: ${t.titleColor};
  }

  .sectionTitle3 {
    fill: ${t.titleColor};
  }

  .sectionTitle {
    text-anchor: start;
    font-family: ${t.fontFamily};
  }


  /* Grid and axis */

  .grid .tick {
    stroke: ${t.gridColor};
    opacity: 0.8;
    shape-rendering: crispEdges;
  }

  .grid .tick text {
    font-family: ${t.fontFamily};
    fill: ${t.textColor};
  }

  .grid path {
    stroke-width: 0;
  }


  /* Today line */

  .today {
    fill: none;
    stroke: ${t.todayLineColor};
    stroke-width: 2px;
  }


  /* Task styling */

  /* Default task */

  .task {
    stroke-width: 2;
  }

  .taskText {
    text-anchor: middle;
    font-family: ${t.fontFamily};
  }

  .taskTextOutsideRight {
    fill: ${t.taskTextDarkColor};
    text-anchor: start;
    font-family: ${t.fontFamily};
  }

  .taskTextOutsideLeft {
    fill: ${t.taskTextDarkColor};
    text-anchor: end;
  }


  /* Special case clickable */

  .task.clickable {
    cursor: pointer;
  }

  .taskText.clickable {
    cursor: pointer;
    fill: ${t.taskTextClickableColor} !important;
    font-weight: bold;
  }

  .taskTextOutsideLeft.clickable {
    cursor: pointer;
    fill: ${t.taskTextClickableColor} !important;
    font-weight: bold;
  }

  .taskTextOutsideRight.clickable {
    cursor: pointer;
    fill: ${t.taskTextClickableColor} !important;
    font-weight: bold;
  }


  /* Specific task settings for the sections*/

  .taskText0,
  .taskText1,
  .taskText2,
  .taskText3 {
    fill: ${t.taskTextColor};
  }

  .task0,
  .task1,
  .task2,
  .task3 {
    fill: ${t.taskBkgColor};
    stroke: ${t.taskBorderColor};
  }

  .taskTextOutside0,
  .taskTextOutside2
  {
    fill: ${t.taskTextOutsideColor};
  }

  .taskTextOutside1,
  .taskTextOutside3 {
    fill: ${t.taskTextOutsideColor};
  }


  /* Active task */

  .active0,
  .active1,
  .active2,
  .active3 {
    fill: ${t.activeTaskBkgColor};
    stroke: ${t.activeTaskBorderColor};
  }

  .activeText0,
  .activeText1,
  .activeText2,
  .activeText3 {
    fill: ${t.taskTextDarkColor} !important;
  }


  /* Completed task */

  .done0,
  .done1,
  .done2,
  .done3 {
    stroke: ${t.doneTaskBorderColor};
    fill: ${t.doneTaskBkgColor};
    stroke-width: 2;
  }

  .doneText0,
  .doneText1,
  .doneText2,
  .doneText3 {
    fill: ${t.taskTextDarkColor} !important;
  }

  /* Done task text displayed outside the bar sits against the diagram background,
     not against the done-task bar, so it must use the outside/contrast color. */
  .doneText0.taskTextOutsideLeft,
  .doneText0.taskTextOutsideRight,
  .doneText1.taskTextOutsideLeft,
  .doneText1.taskTextOutsideRight,
  .doneText2.taskTextOutsideLeft,
  .doneText2.taskTextOutsideRight,
  .doneText3.taskTextOutsideLeft,
  .doneText3.taskTextOutsideRight {
    fill: ${t.taskTextOutsideColor} !important;
  }


  /* Tasks on the critical line */

  .crit0,
  .crit1,
  .crit2,
  .crit3 {
    stroke: ${t.critBorderColor};
    fill: ${t.critBkgColor};
    stroke-width: 2;
  }

  .activeCrit0,
  .activeCrit1,
  .activeCrit2,
  .activeCrit3 {
    stroke: ${t.critBorderColor};
    fill: ${t.activeTaskBkgColor};
    stroke-width: 2;
  }

  .doneCrit0,
  .doneCrit1,
  .doneCrit2,
  .doneCrit3 {
    stroke: ${t.critBorderColor};
    fill: ${t.doneTaskBkgColor};
    stroke-width: 2;
    cursor: pointer;
    shape-rendering: crispEdges;
  }

  .milestone {
    transform: rotate(45deg) scale(0.8,0.8);
  }

  .milestoneText {
    font-style: italic;
  }
  .doneCritText0,
  .doneCritText1,
  .doneCritText2,
  .doneCritText3 {
    fill: ${t.taskTextDarkColor} !important;
  }

  /* Done-crit task text outside the bar — same reasoning as doneText above. */
  .doneCritText0.taskTextOutsideLeft,
  .doneCritText0.taskTextOutsideRight,
  .doneCritText1.taskTextOutsideLeft,
  .doneCritText1.taskTextOutsideRight,
  .doneCritText2.taskTextOutsideLeft,
  .doneCritText2.taskTextOutsideRight,
  .doneCritText3.taskTextOutsideLeft,
  .doneCritText3.taskTextOutsideRight {
    fill: ${t.taskTextOutsideColor} !important;
  }

  .vert {
    stroke: ${t.vertLineColor};
  }

  .vertText {
    font-size: 15px;
    text-anchor: middle;
    fill: ${t.vertLineColor} !important;
  }

  .activeCritText0,
  .activeCritText1,
  .activeCritText2,
  .activeCritText3 {
    fill: ${t.taskTextDarkColor} !important;
  }

  .titleText {
    text-anchor: middle;
    font-size: 18px;
    fill: ${t.titleColor||t.textColor};
    font-family: ${t.fontFamily};
  }
`,"getStyles"),Gs=Hs,Us={parser:ss,db:Ps,renderer:Bs,styles:Gs};export{Us as diagram};
