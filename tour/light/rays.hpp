#pragma once
// Offline diffuse irradiance field. Input is triangle soup in metres, linear RGB.
// Each cell stores six cosine convolutions. RGB = sqrt(bounced light), A = open sky.
#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <thread>
#include <vector>
using namespace std;
struct V {
  float x,y,z;
  float operator[](int i) const {return i==0?x:i==1?y:z;}
  V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
  V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
  V operator*(float b)const{return {x*b,y*b,z*b};}
  float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
  V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
  V unit()const{return (*this)*(1/sqrtf(dot(*this)));}
};
struct Triangle {V a,b,c,rho;};
vector<Triangle> tris;
struct Node {
  V lo{1e6,1e6,1e6},hi{-1e6,-1e6,-1e6};
  int first,end,l=-1,r=-1,axis;
  void add(V p){
    lo={min(lo.x,p.x),min(lo.y,p.y),min(lo.z,p.z)};
    hi={max(hi.x,p.x),max(hi.y,p.y),max(hi.z,p.z)};
  }
};
vector<Node> nodes;
int build(int a,int b){
  int index=nodes.size();
  nodes.emplace_back();
  Node n; n.first=a;n.end=b;
  for(int i=a;i<b;i++){auto t=tris[i];n.add(t.a);n.add(t.b);n.add(t.c);}
  if(b-a>6){
    auto d=n.hi-n.lo;
    int k=n.axis=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2),m=(a+b)/2;
    nth_element(tris.begin()+a,tris.begin()+m,tris.begin()+b,[k](auto t,auto u){
      return (t.a+t.b+t.c)[k]<(u.a+u.b+u.c)[k];
    });
    n.l=build(a,m);n.r=build(m,b);
  }
  nodes[index]=n;return index;
}
struct Ray {
  V p,d,inv;
  float dist=110;
  int hit=-1;
  Ray(V o,V dir):p(o),d(dir),inv{1/dir.x,1/dir.y,1/dir.z}{}
  void trace(int id,bool shadow=false){
    const Node& n=nodes[id];
    float near=.003f,far=dist;
    for(int k=0;k<3;k++){
      float a=(n.lo[k]-p[k])*inv[k],b=(n.hi[k]-p[k])*inv[k];
      near=max(near,min(a,b));far=min(far,max(a,b));
    }
    if(near>far)return;
    if(n.l>=0){
      bool rev=d[n.axis]<0;
      trace(rev?n.r:n.l,shadow);
      if(!shadow||hit<0)trace(rev?n.l:n.r,shadow);
      return;
    }
    for(int i=n.first;i<n.end;i++){
      const auto& t=tris[i];
      V e=t.b-t.a,f=t.c-t.a,h=d.cross(f),s=p-t.a;
      float det=e.dot(h);
      if(fabsf(det)<1e-8f)continue;
      float u=s.dot(h)/det;
      if(u<0||u>1)continue;
      V q=s.cross(e);float v=d.dot(q)/det;
      if(v<0||u+v>1)continue;
      float len=f.dot(q)/det;
      if(len>.003f&&len<dist){hit=i;dist=len;if(shadow)return;}
    }
  }
};
