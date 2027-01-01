import * as T from './three.js'
// Shader animation uses the same pausable clock as the object it dresses.
// Keep a material colour so the simplified Canvas renderer can draw a proxy.
export function veil(kind,color){
 const syrup=kind==='potion',shield=kind==='shield',jet=kind==='jet'
 const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:shield?T.FrontSide:T.DoubleSide,
   uniforms:{clock:{value:0},tint:{value:new T.Color(color)},pulse:{value:0}},
   vertexShader:`
    uniform float clock;
    varying vec3 eye,norm,local;
    varying vec2 st;
    void main(){
      vec3 p=position;
      ${syrup?`
        float u=p.x*23.+p.y*45.+clock*2.7;
        p.z+=.013*sin(u)+.009*sin(length(p.xy)*136.-clock*4.);
      `:jet?`
        p.xz*=1.+.094*sin(p.y*18.+clock*8.);
      `:''}
      st=uv;local=p;
      vec4 mv=modelViewMatrix*vec4(p,1.);
      eye=-mv.xyz;norm=normalMatrix*normal;
      gl_Position=projectionMatrix*mv;
    }`,
   fragmentShader:`
    varying vec3 eye,norm,local;
    varying vec2 st;
    uniform vec3 tint;
    uniform float clock,pulse;
    void main(){
      vec3 v=normalize(eye),n=normalize(norm);
      float rim=pow(1.-clamp(abs(dot(n,v)),0.,1.),2.);
      ${syrup?`
        vec2 p=local.xy*25.;
        float d=length(p);
        vec2 dx=vec2(cos(p.x*3.1+clock),sin(p.y*4.4-clock*1.7));
        float a=sin(dot(p,vec2(2.4,1.3))+clock*2.+dx.x*.9);
        float b=cos(d*7.-clock*3.+dx.y*.8);
        float caustic=pow(abs(a*b),6.);
        vec3 N=normalize(n+vec3(dx.x*b,dx.y*a,0.)*.14);
        vec3 r=reflect(-v,N);
        float spec=pow(max(0.,dot(r,normalize(vec3(.4,.68,.45)))),32.);
        float foam=(1.-smoothstep(.0,.14,abs(cos(8.*d-clock*3.5)+.2*a)))*exp(-d*.34);
        vec3 c=tint*(.61+.15*b+.14*a)+vec3(.11,.33,.15)*(foam+caustic*.5);
        c=mix(c,vec3(.26,.64,.58),rim*.71)+spec*.66;
        gl_FragColor=vec4(c,.71+rim*.22);
      `:shield?`
        vec2 p=vec2(st.x*30.,st.y*15.);
        vec2 cell=vec2(1.,1.732);
        vec2 a=mod(p,cell)-.5*cell,b=mod(p-.5*cell,cell)-.5*cell;
        vec2 h=abs(dot(a,a)<dot(b,b)?a:b);
        float seams=smoothstep(.454,.5,max(h.x,dot(h,vec2(.5,.866))));
        float sweep=pow(.5+.5*cos(local.y*9.-clock*3.),8.);
        gl_FragColor=vec4(tint*(.78+rim)+.33*(pulse+sweep),.052+.41*rim+.17*seams+.06*sweep+.19*pulse);
      `:`
        float flow=sin(st.x*32.+clock+cos(st.y*13.+clock*6.));
        float streak=pow(max(0.,flow),6.);
        gl_FragColor=vec4(tint*(.87+.34*flow)+.3*streak,.65+.21*rim);
      `}
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 })
 m.userData.effect=kind
 m.color=m.uniforms.tint.value
 m.forceSinglePass=true
 return m
}

// One full-screen pass, only for the high WebGL2 profile. Sample opposing
// depths to reject planar slopes. Fade at discontinuities to avoid dark halos.
export function grading(renderer){
 if(!renderer.capabilities?.isWebGL2)return null
 let target
 const size=new T.Vector2(),scene=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={frame:{value:null},zMap:{value:null},texel:{value:new T.Vector2()},clip:{value:new T.Vector2()},balance:{value:new T.Color()}}
 const material=new T.ShaderMaterial({
   uniforms,depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`
    varying vec2 st;
    uniform sampler2D frame,zMap;
    uniform vec2 texel,clip;
    uniform vec3 balance;
    float depthAt(vec2 uv){
      float z=texture2D(zMap,uv).r;
      return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
    }
    void main(){
      vec3 rgb=texture2D(frame,st).rgb;
      float here=depthAt(st);
      float radius=clamp(.142/(texel.y*here),2.,11.);
      float occ=0.;
      vec3 glow=vec3(0.);
      for(int j=0;j<4;j++){
        float a=float(j)*.7854;
        vec2 d=vec2(cos(a),sin(a))*texel;
        vec2 offset=d*radius*(j==0||j==2?.58:1.);
        vec2 dz=here-vec2(depthAt(st-offset),depthAt(st+offset));
        vec2 w=1.-smoothstep(vec2(.08),vec2(.62),abs(dz));
        occ+=clamp(dot(w,dz)/(.045+.008*here)-.06,0.,1.);
        vec2 spread=d*(j==0||j==2?3.:6.);
        glow+=max(texture2D(frame,st-spread).rgb-.62,vec3(0.));
        glow+=max(texture2D(frame,st+spread).rgb-.62,vec3(0.));
      }
      vec3 a=texture2D(frame,st+vec2(.55,.55)*texel).rgb;
      vec3 b=texture2D(frame,st-vec2(.55,.55)*texel).rgb;
      float edge=smoothstep(.15,.82,length(a-b));
      rgb=mix(rgb,(a+b)*.5,edge*.36);
      vec3 lit=rgb*(1.-occ*.061)*balance+glow*.043;
      lit=mix(lit,lit*(1.15-.15*lit),.43);
      gl_FragColor=vec4(lit,1.);
      #include <colorspace_fragment>
    }`
 })
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
 quad.frustumCulled=false;scene.add(quad)
 function release(){target?.dispose();target=null;uniforms.frame.value=uniforms.zMap.value=null}
 return {
   draw(world,camera,n){
     renderer.getDrawingBufferSize(size)
     if(!target){
       target=new T.WebGLRenderTarget(size.x,size.y,{depthTexture:new T.DepthTexture(size.x,size.y),colorSpace:T.SRGBColorSpace})
       // One resolved depth sample per pixel. Smooth silhouettes in the same pass.
       target.samples=0
     }
     if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y)
     uniforms.texel.value.set(1/size.x,1/size.y)
     uniforms.clip.value.set(camera.near,camera.far)
     uniforms.balance.value.set([0xfffaf4,0xf4fffc,0xf8fffb,0xf8f8ff,0xfffaff,0xfffaff][n])
     uniforms.frame.value=target.texture;uniforms.zMap.value=target.depthTexture
     renderer.setRenderTarget(target);renderer.render(world,camera)
     renderer.setRenderTarget(null);renderer.render(scene,screen)
   },
   release,dispose(){release();material.dispose();quad.geometry.dispose()}
 }
}
