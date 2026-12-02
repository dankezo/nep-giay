import {SphereGeometry, TorusGeometry} from 'three';
import {Card, skin} from './paper';

// The long side faces the pavement. Both wheels share an axle beneath the counter.
export function pavementCart(kind: 'xoi' | 'banh-mi' | 'sanitation') {
  const m = new Card();
  const tyre = new TorusGeometry(.20, .022, 5, 16);
  for (const z of [-.265, .265]) {
    m.add(tyre, -.14, .22, z, 1, 1, 1, '#37433f');
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI / 5, x = .18 * Math.cos(a), y = .18 * Math.sin(a);
      m.beam([-.14-x,.22-y,z],[-.14+x,.22+y,z],.012,'#9ba6a1');
    }
  }
  tyre.dispose();
  const steel = '#98aaa4';
  m.box(-.14,.22,0,.052,.052,.56,steel);
  for (const z of [-.21,.21]) {
    m.beam([.28,.25,z],[.56,.48,z],.027,steel);
    m.beam([.31,.27,z],[.34,.015,z],.029,'#4d645a');
  }
  m.box(.55,.48,0,.032,.035,.44,'#6c5540');
  if (kind === 'sanitation') {
    // Galvanised hopper, rolled lip, recessed load and a broom on the back.
    for (const z of [-.217,.217])
      m.cut([[-.45,.72],[-.33,.29],[.26,.29],[.39,.72]],0,0,z,.023,'#728e84');
    m.box(-.385,.50,0,.032,.45,.43,'#668075',0,0,0,-.26);
    m.box(.322,.50,0,.032,.45,.43,'#7a978a',0,0,0,.28);
    m.box(-.02,.61,0,.72,.055,.42,'#485952');
    for (const z of [-.235,.244]) {
      m.box(-.03,.725,z,.88,.035,.032,steel);
      for(const x of [-.25,.04,.22]) m.box(x,.51,z,.016,.33,.012,'#91a397');
      m.box(-.06,.55,z*1.045,.22,.049,.009,'#d7bf78');
    }
    for(const x of [-.45,.39])m.box(x,.725,0,.028,.035,.49,steel);
    m.beam([.30,.44,-.20],[.48,1.02,-.22],.021,'#a17b4e');
    for(let i=0;i<7;i++)m.beam([.35,.57,-.21],[.24+i*.028,.36,-.23],.022,'#ad8750');
    return m;
  }

  const bread = kind === 'banh-mi';
  const paint = bread ? '#9e4535' : '#34776d';
  m.box(-.045,.414,0,.83,.26,.45,paint,skin.plain);
  m.box(-.045,.549,0,.89,.034,.50,steel);
  m.box(-.04,.355,.234,.70,.020,.012,'#d9c79e');
  for(const x of [-.42,.34])for(const z of [-.23,.23])
    m.box(x,.90,z,.025,.70,.025,steel);
  for(let i=0;i<7;i++)m.box(-.04+(i-3)*.133,1.29,0,.133,.035,.62,
    i%2?'#f0e9cf':paint,skin.cloth,.075);
  m.box(-.04,1.205,.30,.78,.095,.03,paint);
  const oval = new SphereGeometry(1,10,6);
  if (bread) {
    // Open-sided cabinet: bright metal uprights and two shelves frame the bread.
    m.box(-.04,.81,-.02,.78,.018,.40,'#b0c1b9');
    for (let i=0;i<6;i++) {
      const x=-.29+(i%3)*.237, y=i<3?.599:.86, z=(i%2)*.047-.035;
      const yaw=i%2?.32:-.24;
      m.add(oval,x,y,z,.125,.045,.047,i%2?'#bd8041':'#dca45b',0,0,yaw);
      for(const nick of [-.059,0,.055]){
        const px=x+Math.cos(yaw)*nick,pz=z-Math.sin(yaw)*nick;
        m.box(px,y+(nick===0?.044:.037),pz,.013,.010,.044,'#f2ca85',0,0,yaw+.48);
      }
    }
    m.box(.29,.60,.12,.12,.07,.13,'#d4d8c5');
    for(let j=0;j<4;j++)m.leaf(.29,.64,.12,.04,.087,'#6a9952',j*1.63,.6);
  } else {
    // Aluminium steamer with a tilted bamboo lid, yellow mung bean and folded leaf packets.
    m.cyl(-.15,.69,0,.169,.145,.23,'#97a6a1',12);
    m.cyl(-.15,.795,0,.183,.183,.039,'#d3d6c8',12);
    m.add(oval,-.15,.812,0,.154,.037,.154,'#e2c66b');
    m.add(oval,-.20,.91,-.10,.185,.029,.174,'#ba9568',0,.97);
    m.box(-.20,.946,-.11,.075,.032,.027,'#6e5940');
    for(let i=0;i<3;i++) {
      const x=.12+i*.068;
      m.leaf(x,.57,.09,.12,.16,'#548456',i*.35,.81);
      m.box(x,.609,.083,.067,.012,.039,'#ccba7f',0,0,.26);
    }
    m.cyl(.18,.65,-.09,.071,.062,.17,'#bc7355',10);
  }
  oval.dispose();
  return m;
}
