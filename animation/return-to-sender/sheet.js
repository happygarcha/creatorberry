function label(t,x,y,s=30){c.fillStyle='rgba(8,10,16,.85)';c.fillRect(x-t.length*s*.33-14,y-s*.75,t.length*s*.66+28,s*1.5);text(t,x,y,s,'#e8edf2');}
window.page=n=>{c.setTransform(1,0,0,1,0,0);Z=1;LIGHT=Object.assign({},LIGHT0);
 if(n===0){rect(0,0,W,H,'#6f7782',0);rect(0,960,W,120,'#59606a',0);
  figure('leah',190,940,1.12,{mood:'tense',worry:.4});label('LEAH',190,1010);
  figure('leah',480,940,1.12,{mood:'flat',coat:false,look:[0,0]});label('LEAH (no coat)',480,1050,22);
  figure('daniel',770,940,1.16,{mood:'sad',worry:.8,look:[0,3],nod:.3});label('DANIEL',770,1010);
  figure('leah',1050,940,1.12,{open:1,tilt:.09,mood:'smile',look:[0,0]});label('THE DOUBLE',1050,1010);
  figure('elder',1310,940,1.0,{mood:'sad',worry:.5,headY:8});label('ELDERLY MAN',1310,1050,24);
  figure('cyclist',1545,940,1.04,{mood:'flat'});label('CYCLIST',1545,1010,24);
  figure('driver',1790,940,1.1,{mood:'sad'});label('DRIVER',1790,1050,24);}
 if(n===1){const e=[['neutral',{}],['fear',{brow:7,worry:.7,mouth:.35,open:1.15}],['resolve',{brow:-3,mood:'tense',look:[3,0]}],['grief',{worry:1,mood:'sad',open:.6,look:[0,3]}]];
  rect(0,0,W,H,'#3b424c',0);
  e.forEach(([nm,p],i)=>{at(260+i*466,280,3,0,()=>head(CAST.leah,p));label('LEAH '+nm,260+i*466,520,24);});
  [['DANIEL guilt',{worry:1,mood:'sad',look:[-3,4],nod:.4}],['DANIEL fear',{brow:6,worry:.8,mouth:.3}]].forEach(([nm,p],i)=>{at(260+i*466,790,3,0,()=>head(CAST.daniel,p));label(nm,260+i*466,1040,24);});
  at(1192,790,3,.05,()=>head(CAST.leah,{open:1,look:[0,0],mood:'smile'}));label('DOUBLE still',1192,1040,24);
  at(1658,780,3,0,()=>head(CAST.leah,{wrong:1,brow:5,worry:1}));label('DOUBLE finale',1658,1040,24);}
 if(n===2){lobby(1.3,{open:1});figure('leah',1010,880,1.0,{turn:.5,look:[4,0],mood:'tense'});label('LOBBY',170,1040);}
 if(n===3){basement(0,{behind:()=>{corridor(0);figure('daniel',1230,860,.95,{mood:'sad',worry:.7,turn:-.5,armL:[[-100,-430],[-120,-520]],handL:'open'});}});figure('leah',690,900,1.0,{turn:.8,look:[4,0],worry:.5,mood:'tense'});label('BASEMENT + WIRE GLASS',280,1040);}
 if(n===4){c.save();c.translate(-1350,-430);c.scale(1.7,1.7);c.translate(-20,-40);Z=1.7;corridor(0);[['elder',1250,.62],['cyclist',1380,.55],['driver',1520,.66]].forEach(([w,x,s])=>figure(w,x,820,s,{mood:'sad',worry:.6}));c.restore();Z=1;label('CORRIDOR OF COMPARTMENTS',330,1040);}
 return cv.toDataURL('image/png').slice(22);};
