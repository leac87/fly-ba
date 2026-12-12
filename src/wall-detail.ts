// Near-field detail over the two bay layouts in facades and upper-art.
// Work in the painter's coordinates so a roller blind, mullion or sill
// stays attached to the same window at every viewing angle. No extra
// surfaces, samplers or per-property textures.
export const joinery=`
float jointMask(float d,float halfWidth,float pixel){
  float w=max(pixel,.001);
  return (1.-smoothstep(halfWidth-.59*w,halfWidth+.59*w,abs(d)))*min(1.,2.*halfWidth/w);
}
vec3 wallClose(vec3 base,vec2 uv,vec2 px,vec3 ray){
  vec2 atlas=vec2(uv.x,1.-uv.y)*vec2(4.,8.);
  vec2 tile=floor(atlas);
  float style=tile.x+tile.y*4.;
  if(style>=28.)return base;
  vec2 sheet=fract(atlas)*512.;
  bool small=style<16.;
  bool palace=style<4.||style==13.;
  bool curtain=style>=8.&&style<=10.;
  bool classic=style==18.||style==19.;
  bool works=style==22.;
  vec2 size=small?vec2(512./12.,32.):vec2(64.);
  vec2 cell=mod(sheet,size);
  if(style==16.)return base;
  if(style==23.){
    float slit=jointMask(mod(cell.y-9.,7.)-2.2,.32,px.y);
    float rim=jointMask(mod(cell.y-9.,7.)-.7,.4,px.y);
    if(cell.y<9.||cell.y>57.||abs(cell.x-32.)>29.)return base;
    return base*(1.-slit*.42+rim*.22);
  }
  vec2 span;
  float top;
  if(small){
    span=curtain?vec2(42.,31.):palace?vec2(16.,21.):
         vec2(style==6.||style==11.?39.:31.,style==6.?14.:18.);
    top=15.-span.y*.5;
  }else if(style<24.){
    span=classic?vec2(32.,45.):works?vec2(54.,33.):vec2(style==20.?48.:56.,47.);
    top=classic?12.:works?15.:9.;
  }else{
    span=style==24.?vec2(34.,46.):vec2(style==25.?40.:style==26.?46.:54.,35.);
    top=style==24.?8.:10.;
  }
  vec2 loc=cell-vec2((size.x-span.x)*.5,top);
  vec2 edgeDist=min(loc,span-loc);
  float edge=min(edgeDist.x,edgeDist.y);
  float pixel=max(px.x,px.y);
  vec3 result=base;
  if(style==17.||((style==20.||works)&&edge< -1.)){
    vec2 brick=vec2(style==17.?6.:5.,2.5);
    float dx=sheet.x+mod(floor(sheet.y/brick.y),2.)*brick.x*.5;
    vec2 bed=mod(vec2(dx,sheet.y)+.29+brick*.5,brick)-brick*.5;
    float grout=max(jointMask(bed.x,.22,px.x),jointMask(bed.y,.19,px.y));
    float lip=jointMask(bed.y-.27,.12,px.y);
    float exposed=1.-smoothstep(.35,1.7,pixel);
    result=mix(base,vec3(.46,.35,.244),exposed*grout*.52);
    result*=1.-.19*lip*exposed;
    if(style==17.)return result;
  }
  // Keep the painted rails, air conditioners and balconies in front.
  bool rail=style==4.||style==5.||style==12.||style==14.||style==15.;
  if(rail&&cell.y>=18.){
    float baluster=jointMask(mod(cell.x+.5,4.)-2.,.27,px.x);
    if(cell.y>=19.&&cell.y<26.&&cell.x>=2.&&cell.x<=41.&&base.r<.39)
      result=mix(result,vec3(.036,.052,.071),baluster*.79);
    return result*(1.+.17*jointMask(cell.y-18.3,.22,px.y)-.27*jointMask(cell.y-29.4,.36,px.y));
  }
  if(!curtain){
    // A drip groove beneath the projecting sill, and daylight on the
    // leading edge. The cornice stays outside the window aperture.
    float sill=loc.y-span.y;
    float depth=classic?1.:palace||style>=24.?3.:1.6;
    float side=1.-smoothstep(1.,3.7,-edgeDist.x);
    float seam=jointMask(sill-depth-.23,.35,px.y);
    float shine=jointMask(sill-depth+.45,.22,px.y);
    result*=1.+side*(.25*shine-.38*seam);
    if(palace||classic){
      float coping=jointMask(loc.y+(palace?1.1:2.25),.32,px.y);
      result*=1.-.33*side*coping;
    }
  }
  if(edge< -1.2)return result;
  float count=works?7.:palace||classic||style>=24.?2.:3.;
  float pitch=span.x/count;
  float dx=mod(loc.x+.5*pitch,pitch)-.5*pitch;
  float dy=works?mod(loc.y+span.y*.125,span.y*.25)-span.y*.125:
           loc.y-(palace?6.5:classic||style==20.||style==21.?10.82:style>=24.?9.8:4.5);
  bool horizontal=works||palace||curtain||style>=18.;
  float metal=works?.29:small?.385:.62;
  float divider=jointMask(dx,metal,px.x);
  float crossbar=horizontal?jointMask(dy,metal,px.y):0.;
  float frame=max(divider,crossbar);
  float rim=jointMask(edge+.22,small?.34:.63,pixel);
  // The painter chooses a different blind drop for each opening. Only
  // sharpen glazing where the underlying glass is still visible.
  float glass=curtain||works?1.:smoothstep(.005,.049,base.b-base.r);
  float pane=smoothstep(-.04,.66,edge);
  float glint=pow(1.-abs(ray.y),4.)*.031+.036*smoothstep(.12,.69,ray.y);
  float shadow=1.-smoothstep(.25,small?2.75:5.,min(loc.x*1.65,loc.y));
  result+=pane*glass*vec3(.54,.81,1.)*glint;
  result*=1.-pane*(.29*shadow+.13*jointMask(dx-.78,.52,px.x)*glass);
  if(!small&&!works){
    float slat=mod(loc.y+1.,2.)-1.;
    float blind=(1.-glass)*pane*(1.-smoothstep(.28,1.16,px.y));
    result*=1.+blind*(.19*jointMask(slat-.86,.14,px.y)-.34*jointMask(slat-.27,.22,px.y));
  }
  vec3 paint=curtain||works||style==20.?vec3(.046,.074,.097):
    style==18.||style==24.||style==25.||style==26.?vec3(.112,.084,.061):vec3(.76,.734,.642);
  float bead=max(jointMask(dx+metal*.68,metal*.27,px.x),horizontal?jointMask(dy+metal*.68,metal*.27,px.y):0.);
  paint+=vec3(.205,.201,.172)*bead;
  result=mix(result,paint,.86*max(rim,frame*glass*pane));
  return result;
}
`
