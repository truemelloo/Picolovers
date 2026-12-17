// Renderização WebGL e geometrias utilizadas nas cenas.

// Image-based lighting. R/G encode the normal's tangent components and B approximates relief.
const vertex = `attribute vec2 a; varying vec2 uv;
void main(){uv=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}`
const fragment = `precision highp float;
varying vec2 uv;
uniform sampler2D product;
uniform sampler2D relief;
uniform vec3 light;
uniform float temperature;
uniform float melt;
void main(){
  vec2 p=uv;
  float drops=.5+.24*sin(31.*p.x+1.5)+.16*sin(59.*p.x)+.1*sin(85.*p.x);
  float y=melt*1.45-.02;
  float rim=p.y-y+drops*.37*sin(3.14159*melt);
  if(rim<0.)discard;
  p.y-=melt*(.18+.25*drops)*(1.-p.y*.36);
  p.x+=sin(p.y*14.+melt*4.)*melt*.027;
  if(p.y<0.||p.x<0.||p.x>1.)discard;
  vec3 field=texture2D(relief,p).rgb;
  p-=light.xy*vec2(.01,.004)*field.b;
  vec4 col=texture2D(product,p);
  vec2 n=field.rg*2.-1.;
  vec3 N=normalize(vec3(n,sqrt(max(.01,1.-dot(n,n)))));
  vec3 L=normalize(vec3(light.xy*1.45,1.));
  float delta=dot(N,L)-N.z;
  float spec=pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),25.);
  vec3 tint=vec3(temperature,1.,2.-temperature);
  col.rgb+=tint*light.z*(col.rgb*delta*.26+spec*.096+field.b*.018);
  // A narrow moving glint follows existing highlights in the syrup.
  float bright=smoothstep(.46,.94,max(col.r,max(col.g,col.b)));
  float gloss=bright*(1.-smoothstep(.4,.57,p.y));
  float sweep=p.x+.31*p.y-.61-light.x*.43-light.y*.12+field.r*.055;
  col.rgb+=gloss*exp(-110.*sweep*sweep)*light.z*vec3(.115,.105,.092);
  col.rgb=mix(col.rgb,col.rgb*1.1+vec3(.16),(1.-smoothstep(.0,.082,rim))*min(1.,melt*12.));
  gl_FragColor=vec4(col.rgb*col.a,col.a);
}`
export function setup(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    preserveDrawingBuffer: true,
  })
  if (!gl) return
  const program = gl.createProgram()
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 1, -1, -1, 1, 1, 1, -1]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(program, 'a')
  gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  const loc = (name) => gl.getUniformLocation(program, name)
  const light = loc('light'),
    melt = loc('melt')
  const textures = ['product', 'relief'].map((name, i) => {
    gl.uniform1i(loc(name), i)
    return gl.createTexture()
  })
  return {
    load(img, map, temp) {
      const h = Math.min(img.height, Math.round(innerHeight * devicePixelRatio * 1.05), 1450)
      canvas.width = Math.round((img.width * h) / img.height)
      canvas.height = h
      gl.viewport(0, 0, canvas.width, h)
      gl.uniform1f(loc('temperature'), temp)
      ;[img, map].forEach((image, i) => {
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, textures[i])
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
          gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      })
    },
    draw(x, y, z, progress) {
      gl.uniform3f(light, x, y, z)
      gl.uniform1f(melt, progress)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
  }
}

// Rounded lobes of different lengths merge in a continuous sheet of syrup.
export function edge(progress, offset = 0) {
  let path = 'M-5 -10V' + (progress * 149 - 45)
  for (let i = 0; i < 19; i++) {
    const x = -5 + i * 6,
      w = 6
    const length =
      (19 + 11 * Math.sin(i * 3.7 + offset) + 6 * Math.cos(i * 8)) * Math.sin(Math.PI * progress)
    const y = progress * 149 - 45
    const mid = x + w * 0.5
    path +=
      ' C' +
      (x + 1.25) +
      ' ' +
      y +
      ' ' +
      (x + 0.3) +
      ' ' +
      (y + length) +
      ' ' +
      mid +
      ' ' +
      (y + length) +
      ' S' +
      (x + w - 1.25) +
      ' ' +
      y +
      ' ' +
      (x + w) +
      ' ' +
      y
  }
  return path + 'V-10Z'
}
