/* UVs sample the lit metal surfaces from the approved sculpture study. */
window.OutframeBrand = {
 mount(canvas) {
  const gl = canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!gl) return {render(){}};
  const vertex = `
   attribute vec3 point; attribute vec2 uv; attribute float side;
   uniform vec2 tilt; uniform float opening; uniform vec2 aspect;
   varying vec2 tex; varying float light;
   void main(){
    vec3 p=point;
    float yaw=tilt.x+side*opening*.48;
    float pitch=tilt.y+side*opening*.20;
    p.x-=side*.48;
    p=vec3(cos(yaw)*p.x+sin(yaw)*p.z,p.y,-sin(yaw)*p.x+cos(yaw)*p.z);
    p=vec3(p.x,cos(pitch)*p.y-sin(pitch)*p.z,sin(pitch)*p.y+cos(pitch)*p.z);
    p.x+=side*(.48+opening*.55);
    p.y+=side*opening*.34;
    float w=1.-p.z*.16;
    gl_Position=vec4(p.xy*aspect,-p.z*.2,w);
    tex=uv; light=1.+.09*sin(yaw*2.+p.y*2.)*abs(yaw);
   }`;
  const fragment=`precision highp float; uniform sampler2D metal; varying vec2 tex; varying float light;
   void main(){vec2 cell=floor(tex*vec2(1320.,1840.)); float grain=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453)-.5; gl_FragColor=vec4(texture2D(metal,tex).rgb*light*(1.+grain*.15),1.);}`;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return {render(){}};
   gl.attachShader(program,shader);
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return {render(){}};
  gl.useProgram(program);
  const vertices=[];
  function half(points,side){
   // Front bevels meet along the center ridge. The recessed inner wall has a curved waist.
   const triangles=[[0,1,2],[0,2,3],[3,2,4],[2,5,4],[4,5,6],[3,4,6],[3,6,7],[0,3,7],[0,7,8]];
   for(const tri of triangles)for(const i of tri){
    const [u,v,z]=points[i], perspective=1-z*.16;
    vertices.push((u-115)/100*perspective,(105-v)/100*perspective,z,u/225,v/216,side);
   }
  }
  half([[16,101,.18],[99,15,0],[99,46,-.12],[53,100,.23],[74,105,-.22],[76,98,-.22],[101,153,-.12],[102,194,0],[19,108,.1]],-1);
  half([[215,97,.18],[130,16,0],[131,52,-.12],[178,97,.23],[154,106,-.22],[153,99,-.22],[132,160,-.12],[130,194,0],[211,104,.1]],1);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  for(const [name,count,offset] of [['point',3,0],['uv',2,12],['side',1,20]]){
   const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,count,gl.FLOAT,false,24,offset);
  }
  const location=name=>gl.getUniformLocation(program,name);
  const tilt=location('tilt'),opening=location('opening'),aspect=location('aspect');
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
  const image=new Image();let ready=false,last=[0,0,0];
  image.onload=()=>{
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
   ready=true;render(...last);canvas.classList.add('ready');
  };
  image.src='assets/metal-study.png';
  function render(open,x,y){
   last=[open,x,y];if(!ready)return;
   const ratio=Math.min(devicePixelRatio,2),w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform2f(tilt,x*.12+open*.12,y*.08);gl.uniform1f(opening,open);
   gl.uniform2f(aspect,Math.min(1,h/w)*.9,Math.min(1,w/h)*.9);
   gl.drawArrays(gl.TRIANGLES,0,vertices.length/6);
  }
  return {render};
 }
};