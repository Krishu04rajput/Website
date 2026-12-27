/* Closed, chamfered solids swept through three cross-sections per chevron. */
window.OutframeBrand = {
  mount(canvas) {
    const gl = canvas.getContext('webgl', {alpha:true, antialias:true});
    if (!gl) return {render(){}};
    const vertices = [];
    function triangle(a,b,c,side,material) {
      const u=b.map((v,i)=>v-a[i]), v=c.map((n,i)=>n-a[i]);
      const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const length=Math.hypot(...normal);
      for (const point of [a,b,c]) vertices.push(...point,...normal.map(n=>n/length),side,material);
    }
    for (const side of [-1,1]) {
      // The corner projects toward the viewer. Each end has its own solid cap.
      const rings=[[.16,.91,.047,.11,-.07],[.84,.01,.205,.19,.13],[.16,-.90,.047,.11,-.07]].map(([x,y,width,depth,z])=>{
        const bevel=.024;
        const profile=[[-width+bevel,depth],[width-bevel,depth],[width,depth-bevel],[width,-depth+bevel],[width-bevel,-depth],[-width+bevel,-depth],[-width,-depth+bevel],[-width,depth-bevel]];
        return profile.map(([dx,dz])=>[(x+dx)*side,y,z+dz]);
      });
      const face=(a,b,c,m)=>side===1?triangle(a,b,c,side,m):triangle(c,b,a,side,m);
      for(let band=0;band<2;band++)for(let j=0;j<8;j++){
        const k=(j+1)%8, top=rings[band], bottom=rings[band+1];
        const material=j===6?1:j%2===1?2:0;
        face(top[j],bottom[j],bottom[k],material);
        face(top[j],bottom[k],top[k],material);
      }
      for(let i=1;i<7;i++){
        face(rings[0][0],rings[0][i],rings[0][i+1],0);
        face(rings[2][0],rings[2][i+1],rings[2][i],0);
      }
    }
    const vertex=`
      attribute vec3 point,normal; attribute float side,material;
      uniform vec2 tilt,aspect; uniform float opening;
      varying vec3 N,P,local; varying float finish;
      void main(){
        float yaw=.14+tilt.x+side*opening*.96;
        float pitch=-.095+tilt.y+side*opening*.26;
        mat3 Y=mat3(cos(yaw),0.,-sin(yaw),0.,1.,0.,sin(yaw),0.,cos(yaw));
        mat3 X=mat3(1.,0.,0.,0.,cos(pitch),sin(pitch),0.,-sin(pitch),cos(pitch));
        mat3 rotation=X*Y;
        P=rotation*(point-vec3(side*.5,0.,0.))+vec3(side*(.5+opening*.49),side*opening*.31,0.);
        N=rotation*normal;local=point;finish=material;
        gl_Position=vec4(P.xy*aspect,-P.z*.22,1.-P.z*.21);
      }`;
    const fragment=`
      precision highp float;
      varying vec3 N,P,local; varying float finish;
      uniform float sequence;
      float brush(vec2 uv){
        vec2 cell=floor(uv), f=fract(uv);
        f=f*f*(3.-2.*f);
        vec4 seed=vec4(0.,1.,57.,58.)+dot(cell,vec2(1.,57.));
        vec4 h=fract(sin(seed)*43758.5453);
        return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)-.5;
      }
      void main(){
        vec3 view=normalize(vec3(0.,0.,4.76)-P);
        vec3 n=normalize(N);
        float grain=brush(vec2(local.x*85.+local.y*18.,local.y*580.));
        n=normalize(n+vec3(.015,-.043,.009)*grain);
        vec3 ray=reflect(-view,n);
        // Sample the reflected studio lights on a virtual wall behind the camera.
        vec2 wall=P.xy+ray.xy*2.6;
        float sweep=.55*sin(sequence*2.1-.4);
        float across=wall.x+.48*wall.y+.65-sweep;
        float softbox=exp(-across*across*2.7)*exp(-.16*wall.y*wall.y);
        float ribbon=exp(-abs(across-.38)*14.)*exp(-.2*wall.y*wall.y);
        float edge=exp(-abs(wall.x-.19*wall.y-1.7)*4.);
        float rim=pow(1.-clamp(dot(n,view),0.,1.),4.);
        vec3 surface=vec3(.63,.54,.45);
        if(finish>.5&&finish<1.5)surface=vec3(.32,.052,.079);
        float polish=finish>1.5?1.45:1.;
        vec3 radiance=surface*(.015+softbox*.99+ribbon*.85+grain*.017)*polish;
        radiance+=vec3(.57,.62,.70)*(edge*.18+rim*.07);
        vec3 mapped=radiance/(radiance+.70);
        gl_FragColor=vec4(pow(max(mapped,vec3(0.)),vec3(.55)),1.);
      }`;
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    for(const [name,size,offset] of [['point',3,0],['normal',3,12],['side',1,24],['material',1,28]]){
      const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,size,gl.FLOAT,false,32,offset);
    }
    const sequence=gl.getUniformLocation(program,'sequence');
    const tilt=gl.getUniformLocation(program,'tilt'),opening=gl.getUniformLocation(program,'opening'),aspect=gl.getUniformLocation(program,'aspect');
    gl.enable(gl.DEPTH_TEST);
    return {render(open,x,y,progress=0){
      const ratio=Math.min(devicePixelRatio,2),w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
      if(!w||!h)return;
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(sequence,progress);
      gl.uniform2f(tilt,x*.24+.21*Math.sin(progress*Math.PI),y*.13+.075*Math.sin(progress*2.6));gl.uniform1f(opening,open);
      gl.uniform2f(aspect,Math.min(1,h/w)*.9/1.7,Math.min(1,w/h)*.9/1.7);
      gl.drawArrays(gl.TRIANGLES,0,vertices.length/8);
    }};
  }
};
