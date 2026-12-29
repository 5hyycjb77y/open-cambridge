// Dense, time-varying irradiance. Coordinates in survey feet, east/north/up.
// In each column, integrate light arriving from nearby facades and ground.
// Four levels store east and west bounce, diffuse window light and sky access.
// An extra plane carries grade and the two low-sun visibility terms.
constexpr int tw=2*width, th=2*rows;
constexpr float twilightLevels[]={4,18,42,86};
const V morningSun=V{251,-78,120}.unit(), eveningSun=V{-250,-125,87}.unit();
const V dawnSun=V{330,-55,36}.unit(), duskSun=V{-330,-55,36}.unit();
const int arcs=24;
array<V,arcs> nearRays;

bool openSky(V p,V d) {
  Ray shadow(p,d);
  shadow.dist=360;
  shadow.trace(0,true);
  return shadow.hit<0;
}
void twilightProbe(int x,int y,float grade) {
  auto pixel=bytes.data()+4*(x+tw*y);
  const V base{(x+.5f)*6-14336,(y+.5f)*6-9600,grade};
  const int stride=4*tw*th;
  for(int h=0;h<4;h++) {
    V p=base+V{0,0,twilightLevels[h]};
    float east=0,west=0,lamp=0,sky=0;
    for(V d:nearRays) {
      Ray r(p,d);
      r.dist=204;
      r.trace(0);
      if (r.hit<0) { if (d.z>0) sky+=1; continue; }
      const auto &t=tris[r.hit];
      V n=(t.b-t.a).cross(t.c-t.a);
      if(n.dot(n)<1.e-10f)continue;
      n=n.unit();
      if(n.dot(d)>0)n=n*(-1);
      V spot=p+d*r.dist+n*.055f;
      float a=n.dot(morningSun), b=n.dot(eveningSun);
      const float rho=t.rho.dot({.2126,.7152,.0722});
      if(a>0 && openSky(spot,morningSun))east+=rho*a;
      if(b>0 && openSky(spot,eveningSun))west+=rho*b;
      // Approximate warm spill from occupied vertical facades. No claim
      // about the position or occupancy of individual windows.
      if(fabsf(n.z)<.32f && spot.z>grade+2)
        lamp+=(1-fabsf(n.z))/(1+r.dist*r.dist/2304);
    }
    auto out=pixel+h*stride;
    out[0]=encode(sqrtf(east*3.22f/arcs));
    out[1]=encode(sqrtf(west*3.9f/arcs));
    out[2]=encode(sqrtf(lamp/arcs));
    out[3]=encode(sky/(arcs*.75f));
  }
  auto surface=pixel+4*stride;
  surface[0]=encode((grade+32)/255);
  V origin=base+V{0,0,.3f};
  surface[1]=openSky(origin,dawnSun)?255:0;
  surface[2]=openSky(origin,duskSun)?255:0;
  surface[3]=0;
}
int traceTwilight(){
  bytes.resize(size_t(tw)*th*4*5);
  for(int k=0;k<arcs;k++){
    float z=(k+.5f)*1.12f/arcs-.28f;
    float a=k*2.39996323f+.15f, r=sqrtf(1-z*z);
    nearRays[k]={r*cosf(a),r*sinf(a),z};
  }
  atomic<int> next{0};
  vector<thread> pool;
  for(int k=0;k<6;k++)pool.emplace_back([&](){
    for(int j;(j=next++)<th;){
      for(int i=0;i<tw;i++)twilightProbe(i,j,floorAt(.5f*i-.25f,.5f*j-.25f));
      if(j%128==0)fprintf(stderr,"twilight %d / %d\n",j,th);
    }
  });
  for(auto &t:pool)t.join();
  FILE* out=fopen("twilight.rgba","wb");
  return !out||fwrite(bytes.data(),1,bytes.size(),out)!=bytes.size()||fclose(out);
}
