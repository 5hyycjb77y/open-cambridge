#include "rays.hpp"
int main(int argc,char** argv){
  if(argc!=10){fprintf(stderr,"triangles output nx ny nz x0 y0 z0 step\n");return 1;}
  FILE* in=fopen(argv[1],"rb");if(!in)return 1;
  Triangle t;while(fread(&t,sizeof t,1,in))tris.push_back(t);
  fclose(in);if(tris.empty())return 1;
  build(0,tris.size());
  int nx=atoi(argv[3]),ny=atoi(argv[4]),nz=atoi(argv[5]),count=nx*ny*nz;
  V origin{strtof(argv[6],nullptr),strtof(argv[7],nullptr),strtof(argv[8],nullptr)};
  float step=atof(argv[9]);
  vector<unsigned char> bytes(count*24);
  const V sun=V{-21,14,15}.unit();
  constexpr int samples=192;
  printf("%zu triangles, %d probes, %d primary rays\n",tris.size(),count,count*samples);
  atomic<int> next{0};
  auto bake=[&](){
    for(int j;(j=next++)<count;){
      V p=origin+V{float(j%nx),float(j/nx%ny),float(j/nx/ny)}*step;
      V radiance[6]={};float sky[6]={},weights[6]={};
      for(int i=0;i<samples;i++){
        float y=(i+.5f)*2/samples-1,r=sqrtf(1-y*y),a=(i+.25f)*2.39996323f;
        V d{r*cosf(a),y,r*sinf(a)},bounce{};
        Ray ray(p,d);ray.trace(0);
        if(ray.hit>=0){
          auto& s=tris[ray.hit];
          V n=(s.b-s.a).cross(s.c-s.a).unit();
          if(n.dot(d)>0)n=n*(-1);
          float cosSun=n.dot(sun);
          if(cosSun>0){
            Ray light(p+d*ray.dist+n*.012f,sun);light.trace(0,true);
            if(light.hit<0)bounce=s.rho*(cosSun*3.1f/3.14159265f);
          }
        }
        for(int k=0;k<3;k++){
          int l=2*k+(d[k]<0);float w=fabsf(d[k]);
          radiance[l]=radiance[l]+bounce*w;
          if(ray.hit<0&&y>0)sky[l]+=w;
          weights[l]+=w;
        }
      }
      for(int l=0;l<6;l++)for(int c=0;c<4;c++){
        float v=c==3?sky[l]/weights[l]:sqrtf(radiance[l][c]/weights[l]);
        bytes[4*(j+l*count)+c]=roundf(255*min(1.f,v));
      }
    }
  };
  vector<thread> pool;
  for(int i=0;i<6;i++)pool.emplace_back(bake);
  for(auto& th:pool)th.join();
  FILE* out=fopen(argv[2],"wb");if(!out)return 1;
  return fwrite(bytes.data(),1,bytes.size(),out)!=bytes.size()||fclose(out);
}
