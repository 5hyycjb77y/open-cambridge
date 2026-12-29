// Afterlight in Walk survey feet. Share its triangle BVH and shadow rays.
// Axes are east, north, up. Probe levels follow the local terrain.
#include "../../tour/light/rays.hpp"
#include <array>
#include <string>
namespace {
constexpr int width=2304, rows=1792, samples=192, layers=3;
constexpr float step=12, range=360;
constexpr V colors[]={{.36,.34,.31},{.43,.25,.18},{.54,.50,.45},{.17,.20,.22}};
constexpr float levels[]={4,22,64};
const V sun=V{-240,-144,205}.unit();
array<float,922*717> land;
vector<unsigned char> bytes(width*rows*layers*24);
array<V,samples> sphere;
struct Face { V a,b,c; float kind; };
static_assert(sizeof(Face)==40);
float floorAt(float i,float j){
  float x=(i+.5f)*step/30, y=(j+.5f)*step/30;
  int a=min(920,int(x)),b=min(715,int(y));
  auto p=land.data()+a+922*b;
  float u=min(1.f,x-a),v=min(1.f,y-b);
  return (1-v)*((1-u)*p[0]+u*p[1])+v*((1-u)*p[922]+u*p[923]);
}
unsigned char encode(float v){return roundf(255*clamp(v,0.f,1.f));}
void probe(int x,int y,int h,float ground){
  V p{(x+.5f)*step-14336,(y+.5f)*step-9600,ground+levels[h]};
  V energy[6]={};float sky[6]={},weights[6]={};
  for(V d:sphere){
    V bounce{};
    Ray ray(p,d);
    float earth=d.z<0 ? -levels[h]/d.z : range+1;
    ray.dist=min(range,earth);
    ray.trace(0);
    bool hit=ray.hit>=0;
    if(hit||earth<range) {
      V n{0,0,1}, rho{.21f,.20f,.18f};
      if(hit) {
        const auto& t=tris[ray.hit];
        n=(t.b-t.a).cross(t.c-t.a).unit();
        if(n.dot(d)>0)n=n*(-1);
        rho=t.rho;
      }
      float cosSun=n.dot(sun);
      if(cosSun>0) {
        Ray shadow(p+d*ray.dist+n*.04f,sun);
        shadow.dist=range;
        shadow.trace(0,true);
        if(shadow.hit<0)bounce=rho*(cosSun*3.17f/3.14159265f);
      }
    }
    for(int k=0;k<3;k++){
      int l=2*k+(d[k]<0);float w=fabsf(d[k]);
      energy[l]=energy[l]+bounce*w;
      if(!hit&&d.z>0)sky[l]+=w;
      weights[l]+=w;
    }
  }
  for(int l=0;l<6;l++){
    auto out=bytes.data()+4*(x+width*(y+rows*(l+6*h)));
    for(int c=0;c<3;c++)out[c]=encode(sqrtf(energy[l][c]/weights[l]));
    // The downward lobe sees no sky, so store the terrain elevation there.
    out[3]=l==5 ? encode((ground+32)/255) : encode(sky[l]/weights[l]);
  }
}
#include "twilight.hpp"
}
int main(int argc,char** argv){
  FILE* terrain=fopen("land.f32","rb");
  if(!terrain||fread(land.data(),sizeof(float),land.size(),terrain)!=land.size())return 1;
  fclose(terrain);
  FILE* in=fopen("shells.f32","rb");if(!in)return 1;
  Face f;
  while(fread(&f,sizeof f,1,in))tris.push_back({f.a,f.b,f.c,colors[int(f.kind)]});
  fclose(in);if(tris.empty())return 1;
  build(0,tris.size());
  if(argc==2 && string(argv[1])=="twilight")return traceTwilight();
  for(int i=0;i<samples;i++) {
    float z=(i+.5f)*2/samples-1, r=sqrtf(1-z*z), a=(i+.25f)*2.39996323f;
    sphere[i]={r*cosf(a),r*sinf(a),z};
  }
  atomic<int> next{0};
  vector<thread> pool;
  for(int k=0;k<6;k++)pool.emplace_back([&](){
    for(int j;(j=next++)<rows;){
      for(int i=0;i<width;i++){
        float ground=floorAt(i,j);
        for(int h=0;h<layers;h++)probe(i,j,h,ground);
      }
      if(j%32==0)fprintf(stderr,"%d / %d rows\n",j,rows);
    }
  });
  for(auto& th:pool)th.join();
  FILE* out=fopen("six.rgba","wb");
  return !out||fwrite(bytes.data(),1,bytes.size(),out)!=bytes.size()||fclose(out);
}
