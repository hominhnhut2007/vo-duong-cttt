// Dò tia vào thân người 3D (khối cơ hoà mượt vào nhau). vào: prims.txt, rays.bin -> hits.bin
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{int type,grp,part;float k;float c[3],b[3],r[3],M[9];float bc[3],br;}Prim;
static Prim P[600];static int n=0,ng=0;static int gs[40],ge[40];static float gk[40],gc[40][3],gr[40];
static inline float dot3(const float*a,const float*b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
static float prim(const Prim*q,const float*p){
  if(q->type==0||q->type==2){float d[3]={p[0]-q->c[0],p[1]-q->c[1],p[2]-q->c[2]},l[3];for(int i=0;i<3;i++)l[i]=dot3(q->M+3*i,d);
    float a=0,b=0;for(int i=0;i<3;i++){float t=l[i]/q->r[i];a+=t*t;t/=q->r[i];b+=t*t;}a=sqrtf(a);b=sqrtf(b);if(b<1e-6)return -fminf(q->r[0],fminf(q->r[1],q->r[2]));return a*(a-1)/b;}
  // round cone
  float ba[3]={q->b[0]-q->c[0],q->b[1]-q->c[1],q->b[2]-q->c[2]},pa[3]={p[0]-q->c[0],p[1]-q->c[1],p[2]-q->c[2]};
  float l2=dot3(ba,ba),rr=q->r[0]-q->r[1],a2=l2-rr*rr,il2=1/l2,y=dot3(pa,ba),z=y-l2;float t[3];for(int i=0;i<3;i++)t[i]=pa[i]*l2-ba[i]*y;
  float x2=dot3(t,t),y2=y*y*l2,z2=z*z*l2,k=(rr>0?1:-1)*rr*rr*x2;
  if((z>0?1:-1)*a2*z2>k)return sqrtf(x2+z2)*il2-q->r[1];
  if((y>0?1:-1)*a2*y2<k)return sqrtf(x2+y2)*il2-q->r[0];
  return (sqrtf(x2*a2*il2)+y*rr)*il2-q->r[0];
}
static inline float smin(float a,float b,float k){float h=fmaxf(k-fabsf(a-b),0)/k;return fminf(a,b)-h*h*k*.25f;}
static float scene(const float*p,int*id,int*grp){
  float D=1e9;float best=1e9;int bi=-1,bg=-1;
  for(int g=0;g<ng;g++){float dx=p[0]-gc[g][0],dy=p[1]-gc[g][1],dz=p[2]-gc[g][2],bd=sqrtf(dx*dx+dy*dy+dz*dz)-gr[g];
    if(bd>D+gk[g]+.5f)continue; if(bd>12&&D>1e8){D=bd;continue;} if(bd>12){D=fminf(D,bd);continue;}
    float d=1e9;for(int i=gs[g];i<ge[g];i++){const Prim*q=&P[i];float e=prim(q,p);
      if(q->type>=2){d=-smin(-d,e,q->k);} // khoét rãnh
      else{ d=d>1e8?e:smin(d,e,q->k); if(id&&e<best){best=e;bi=i;} }}
    if(d<D)bg=g; D=D>1e8?d:smin(D,d,gk[g]);}
  if(id){*id=bi;*grp=bg;}return D;
}
int main(int c,char**v){
  FILE*f=fopen(v[1],"r");char s[1024];int cur=-1;
  while(fgets(s,1024,f)){ if(s[0]=='G'){cur=ng++;gs[cur]=n;ge[cur]=n;sscanf(s,"G %f",&gk[cur]);continue;}
    Prim*q=&P[n];float a[24];int o=0,m=0,x;char*t=s;while(m<24&&sscanf(t,"%f%n",&a[m],&x)==1){t+=x;m++;}if(m<10)continue;
    q->type=a[0];q->part=a[1];q->k=a[2];for(int i=0;i<3;i++){q->c[i]=a[3+i];q->b[i]=a[6+i];q->r[i]=a[9+i];}for(int i=0;i<9;i++)q->M[i]=m>12?a[12+i]:0;q->grp=cur;
    if(q->type==1||q->type==3){for(int i=0;i<3;i++)q->bc[i]=(q->c[i]+q->b[i])/2;float d[3]={q->c[0]-q->b[0],q->c[1]-q->b[1],q->c[2]-q->b[2]};q->br=sqrtf(dot3(d,d))/2+fmaxf(q->r[0],q->r[1]);}
    else{memcpy(q->bc,q->c,12);q->br=fmaxf(q->r[0],fmaxf(q->r[1],q->r[2]));}
    n++;ge[cur]=n;}
  fclose(f);
  for(int g=0;g<ng;g++){float m[3]={0,0,0};int w=0;for(int i=gs[g];i<ge[g];i++)if(P[i].type<2){for(int j=0;j<3;j++)m[j]+=P[i].bc[j];w++;}for(int j=0;j<3;j++)gc[g][j]=m[j]/w;
    gr[g]=0;for(int i=gs[g];i<ge[g];i++)if(P[i].type<2){float d[3]={P[i].bc[0]-gc[g][0],P[i].bc[1]-gc[g][1],P[i].bc[2]-gc[g][2]};gr[g]=fmaxf(gr[g],sqrtf(dot3(d,d))+P[i].br+1);}}
  f=fopen(v[2],"rb");fseek(f,0,2);long N=ftell(f)/24;rewind(f);float*R=malloc(N*24);fread(R,24,N,f);fclose(f);
  float*O=calloc(N,40);
  #pragma omp parallel for schedule(dynamic,2000)
  for(long i=0;i<N;i++){float*r=R+6*i,*o=O+10*i;float t=0,p[3];int hit=0;
    for(int k=0;k<220&&t<260;k++){for(int j=0;j<3;j++)p[j]=r[j]+r[3+j]*t;float d=scene(p,0,0);if(d<.01f){hit=1;break;}t+=fmaxf(d*.75f,.008f);}
    if(!hit){o[9]=-1;continue;}int id,g;scene(p,&id,&g);float e=.12f,nn[3];
    for(int j=0;j<3;j++){float a[3]={p[0],p[1],p[2]},b[3]={p[0],p[1],p[2]};a[j]+=e;b[j]-=e;nn[j]=scene(a,0,0)-scene(b,0,0);}
    float l=sqrtf(dot3(nn,nn))+1e-9;for(int j=0;j<3;j++)nn[j]/=l;
    float ao=0,cv=0,w=1;for(int k=1;k<=6;k++){float h=k*k*.42f,q[3]={p[0]+nn[0]*h,p[1]+nn[1]*h,p[2]+nn[2]*h};float d=scene(q,0,0);ao+=w*fmaxf(0,h-d)/h;if(k==2)cv=(d-h)/h;w*=.82f;}
    o[0]=p[0];o[1]=p[1];o[2]=p[2];o[3]=nn[0];o[4]=nn[1];o[5]=nn[2];o[6]=ao/3.9f;o[7]=g;o[8]=cv;o[9]=id<0?-1:P[id].part;}
  f=fopen(v[3],"wb");fwrite(O,40,N,f);fclose(f);return 0;}
