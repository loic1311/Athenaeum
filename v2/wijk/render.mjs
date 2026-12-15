// Single immutable triangle stream. The light pass is independent of the camera.
const vertex=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 pigment;
layout(location=3) in float kind;
uniform vec4 axis[3];
uniform vec2 scale;
uniform float inverseDepth;
uniform vec3 sun,side;
uniform bool casting;
out vec3 world,n,base,shade;
flat out float material;
void main(){
 world=position;n=normal;base=pigment;material=kind;
 vec4 p=vec4(position,1);
 vec3 v=vec3(dot(axis[0],p),dot(axis[1],p),dot(axis[2],p));
 shade=vec3(dot(position,side),dot(position,cross(sun,side)),-dot(position,sun))/54.;
 // Clip foreground geometry in the vertex pass. Keep the floor and
 // ordinary depth ordering, without per-fragment discard in the plaza.
 float depth=-v.z/110.;
 if(position.y>.85)depth-=max(0.,v.z*inverseDepth-.95)*20.;
 gl_Position=casting?vec4(shade,1):vec4(v.xy*scale,depth,1.-v.z/165.);
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 world,n,base,shade;
flat in float material;
uniform vec3 sun;
uniform float day,gold;
uniform highp sampler2DShadow depth;
uniform bool casting;
out vec4 outColor;
void main(){
 if(casting){outColor=vec4(1);return;}
 vec3 uv=shade*.5+.5;
 float d=dot(sun,n);
 float lit=1.;
 if(max(abs(shade.x),abs(shade.y))<.998){
   uv.z-=max(.00065,.0016*(1.-d));
   lit=texture(depth,uv);
 }
 float ambient=.68+.22*n.y;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 vec3 albedo=base;
 if(material==1.){
   vec2 xy=world.xz*1.35;
   xy.x+=floor(xy.y)*.5;
   vec2 seam=abs(fract(xy)-.5);
   albedo*=.98+.046*fract(dot(floor(xy),vec2(.618,.379)));
   albedo*=1.-.09*smoothstep(.4,.5,max(seam.x,seam.y));
 }
 if(material==2.)albedo*=.93+.07*smoothstep(.0,.32,fract(world.y*3.));
 if(material==3.)albedo*=.91+.09*step(.22,fract(world.y*4.4));
 vec3 sky=mix(vec3(.32,.43,.65),vec3(.83,.88,1.),day);
 vec3 direct=mix(vec3(.26,.32,.52),mix(vec3(1.05,.94,.73),vec3(1.4,.74,.36),gold),day);
 vec3 col=albedo*(ambient*sky*.88+max(0.,d)*lit*direct*.66);
 if(material==4.) col=mix(col,vec3(1.,.72,.31),.44+.56*(1.-day));
 if(material==5.) col=mix(col,vec3(1.,.83,.47),1.-day*.91);
 if(material==6.) col+=vec3(.56,.25,.04)*(1.-day);
 if(material==7.){
   float ripple=sin(21.*length(world.xz)+sin(world.x*3.));
   col+=vec3(.5,.82,1.)*(.04*ripple+.15*smoothstep(.78,1.,ripple)*(.4+.6*day));
 }
 float mist=smoothstep(29.,74.,length(world.xz));
 vec3 fog=mix(vec3(.08,.14,.24),mix(vec3(.81,.85,.77),vec3(1.,.72,.46),gold),day);
 col=mix(col,fog,mist*.91);
 outColor=vec4(col+(grain-.5)*.027,1.);
}`;
export function renderer(canvas,makeMesh,lite=false,automatic=false){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:!lite,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL 2 ontbreekt');
 // Local capability check only. Never log or persist the GPU string.
 const ext=gl.getExtension('WEBGL_debug_renderer_info');
 const software=!!ext&&/swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
 if(automatic&&software)lite=true;
 const program=gl.createProgram();
 function attach(type,code){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,code);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 attach(gl.VERTEX_SHADER,vertex);attach(gl.FRAGMENT_SHADER,fragment);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc=Object.fromEntries(['casting','inverseDepth','scale','sun','side','axis[0]','day','gold'].map(k=>[k,gl.getUniformLocation(program,k)]));
 const buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12)}
 const size=Math.min(lite?1024:2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));
 const depth=gl.createTexture(),fb=gl.createFramebuffer();
 gl.bindTexture(gl.TEXTURE_2D,depth);
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
 for(const [key,value] of [[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],
   [gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])
   gl.texParameteri(gl.TEXTURE_2D,key,value);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Geen schaduwbuffer');
 gl.enable(gl.DEPTH_TEST);
 let count,shadowHour;
 function upload(data){
   count=data.length/10;
   gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
   shadowHour=undefined;
 }
 upload(makeMesh(lite));
 function draw(camera,light){
   const {day,gold,hour}=light;
   if(gl.isContextLost())return;
   if(hour!==shadowHour){
     const a=-.8+1.55*Math.max(0,Math.min(1,(hour-8)/10)),alt=.56+.39*day-.46*gold;
     gl.uniform3f(loc.sun,Math.sin(a)*Math.cos(alt),Math.sin(alt),Math.cos(a)*Math.cos(alt));
     gl.uniform3f(loc.side,Math.cos(a),0,-Math.sin(a));
     gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
     gl.viewport(0,0,size,size);gl.uniform1i(loc.casting,1);
     gl.clear(gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,count);
     gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,depth);
     shadowHour=hour;
   }
   gl.uniform1i(loc.casting,0);gl.uniform4fv(loc['axis[0]'],camera.axes.flat());
   gl.uniform1f(loc.inverseDepth,camera.inverseDepth);
   gl.uniform2fv(loc.scale,camera.scale);gl.uniform1f(loc.day,day);gl.uniform1f(loc.gold,gold);
   gl.viewport(0,0,canvas.width,canvas.height);
   gl.clearColor(.17+.49*day,.26+.5*day,.34+.53*day,1);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.drawArrays(gl.TRIANGLES,0,count);
 }
 return {draw,upload,software,lite,dispose(){gl.deleteFramebuffer(fb);gl.deleteTexture(depth);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}};
}
