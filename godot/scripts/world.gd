extends Node3D
var camera=Camera3D.new()
var sun=DirectionalLight3D.new()
var map:Node3D
var actors={}
var lights=[]
var boats=[]
var flares=[]
var motes=[]
var dust=[]
var prev_step=-1
var halo_tex:GradientTexture2D
var zone=-1
var clock=0.0
var bridge
var atlas=preload('res://assets/actors.png')
var materials={}
var back:Sprite3D
func _ready():
 var grad=Gradient.new()
 grad.colors=PackedColorArray([Color(1,.83,.32,.98),Color(1,.4,.07,.48),Color(1,.25,.03,.12),Color(1,.2,.03,0)])
 grad.offsets=PackedFloat32Array([0,.11,.36,1])
 halo_tex=GradientTexture2D.new()
 halo_tex.gradient=grad
 halo_tex.fill=GradientTexture2D.FILL_RADIAL
 halo_tex.fill_from=Vector2(.5,.5)
 halo_tex.fill_to=Vector2(1,.5)
 add_child(camera)
 camera.fov=38
 camera.current=true
 add_child(sun)
 sun.shadow_enabled=true
 sun.rotation_degrees=Vector3(-40,-42,0)
 sun.light_color=Color('ffd692')
 var env=Environment.new()
 env.background_mode=Environment.BG_COLOR
 env.background_color=Color('dd9253')
 env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
 env.ambient_light_color=Color('ffefde')
 env.ambient_light_energy=0.68
 camera.environment=env
 if OS.has_feature('web'): bridge=JavaScriptBridge.get_interface('window')
func part(parent,mat,x,y,z,w,h,d):
 var node=MeshInstance3D.new()
 var mesh=BoxMesh.new()
 mesh.size=Vector3(w,h,d)
 var key=mat+str(mesh.size)
 if not materials.has(key):
  var m=StandardMaterial3D.new()
  m.texture_filter=BaseMaterial3D.TEXTURE_FILTER_NEAREST
  m.albedo_texture=load('res://assets/'+mat+'.png')
  m.uv1_scale=Vector3(max(1,w/4),max(1,max(h,d)/4),1)
  if mat=='silk':m.uv1_scale=Vector3(0.17,0.4,1)
  materials[key]=m
 mesh.material=materials[key]
 node.mesh=mesh
 parent.add_child(node)
 node.position=Vector3(x,y,z)
 return node
func glow(x,y,z,r):
 var h=Sprite3D.new()
 h.texture=halo_tex
 h.pixel_size=r/64.
 h.position=Vector3(x,y,z)
 h.billboard=BaseMaterial3D.BILLBOARD_ENABLED
 h.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
 map.add_child(h)
 flares.append(h)
 return h
func lamp(x,z,height=2.2):
 part(map,'wood',x,height/2,z,0.13,height,0.13)
 part(map,'tile',x,height+.27,z,.57,.1,.57)
 part(map,'wood',x,height-.27,z,.48,.1,.48)
 var fire=part(map,'silk',x,height,z,.38,.48,.38)
 var m=StandardMaterial3D.new()
 m.emission_enabled=true
 m.emission=Color('ffb238')
 m.emission_energy_multiplier=1.5
 fire.material_override=m
 var light=OmniLight3D.new()
 map.add_child(light)
 light.position=Vector3(x,height,z+.28)
 light.light_color=Color('ff8729')
 light.omni_range=5
 lights.append(light)
 glow(x,height+.16,z+.28,2.9)
func build(id):
 if map:map.queue_free()
 zone=id
 lights=[]
 boats=[]
 flares=[]
 motes=[]
 dust=[]
 map=Node3D.new()
 add_child(map)
 var night=id==3
 sun.light_energy=[.65,.64,.48,.27,.54][id]
 camera.environment.ambient_light_color=[Color('ffddc1'),Color('fff7dd'),Color('bdccd9'),Color('9ea2e9'),Color('ffcca5')][id]
 back=Sprite3D.new()
 map.add_child(back)
 back.texture=load('res://assets/'+['palace','port','forest','night','palace'][id]+'.jpg')
 back.pixel_size=.059
 back.texture_filter=BaseMaterial3D.TEXTURE_FILTER_NEAREST
 back.scale.y=.42 if id in [1,2] else .67
 back.position=Vector3(0,1.23 if id in [1,2] else 3.55,-14)
 back.modulate=Color('ffc694') if id==4 else Color.WHITE
 if id in [1,2]:
  var sea=MeshInstance3D.new()
  var plane=PlaneMesh.new()
  plane.size=Vector2(46,32)
  plane.subdivide_width=72
  plane.subdivide_depth=60
  var shader=ShaderMaterial.new()
  shader.shader=preload('res://shaders/water.gdshader')
  shader.set_shader_parameter('ripples',preload('res://assets/soil.png'))
  shader.set_shader_parameter('river',id==2)
  plane.material=shader
  sea.mesh=plane
  map.add_child(sea)
  sea.position.y=-.44
  part(map,'wood' if id==1 else 'stone',0,-.35,0,22,.7,8)
  for i in range(-10,11,2):
   for z in [-3.85,3.85]:
    part(map,'wood' if id==1 else 'stone',i,0,z,.32,1.6,.32)
    if id==2: part(map,'stone',i,.56,z,2,.16,.21)
  if id==1:
   for x in [-5,4]:
    var boat=Node3D.new()
    map.add_child(boat)
    boat.position=Vector3(x,0,-6.3)
    boats.append(boat)
    for j in 4:part(boat,'wood',0,j*.17-.35,0,3.2+j*.45,.2,1+j*.15)
    part(boat,'wood',0,1.5,0,.09,3,.1)
    for i in 7:part(boat,'silk',.14*i,.6+i*.28,0,2.6-.28*i,.29,.08)
  else:
   for i in 6:part(map,'wood',-5,.16,-2,.19,.23,1.2).rotation.y=i*.55
   lamp(-5,-2,.55)
   for j in 16:
    var ember=glow(-5,.57,-2,.28)
    motes.append(ember)
 else:
  part(map,'stone',0,-.25,0,34,.5,22)
  for s in [-1,1]:
   part(map,'brick',s*8,1,-6,10,2,1)
   part(map,'tile',s*8,2,-6,10.3,.2,1.28)
   if not night:
    for j in 10:
     var w=2.35-j*.185
     part(map,'brick',s*(2.05+w*.5),.26+.49*j,-5,w,.5,1.8)
     part(map,'brick',s*(2.05+w*.5),.47+.49*j,-5,w+.28,.12,2)
   else:
    for x in [2.9,6,9]:
     part(map,'wood',s*x,2,-4.8,.37,4,.37)
     part(map,'stone',s*x,.35,-4.8,.65,.7,.65)
    for j in 5:part(map,'tile',s*5,4+j*.29,-5,10,.36,5-j*.78)
   if id==4 or night:
    for x in [2.9,6]:part(map,'silk',s*x,2.85,-4.39,.8,2.55,.09)
  if id==4:part(map,'silk',0,.012,0,3,.02,10)
 for s in [-1,1]:
  lamp(s*3,-3.5)
  lamp(s*7,-2.75)
  lamp(s*6,3.55,1.45)
  if id==2:
   for j in 8:
    var x=s*(9.+sin(j*9.3)*2.)
    var z=-5.5-j*.85
    part(map,'wood',x,3,z,.7,7,.72).rotation.z=sin(j)*.21
    for k in 4:part(map,'soil',x,4.+k*.52,z,3.7-k*.55,.76,3.4-k*.48).rotation.y=j+k*.6
  if id in [0,1,2]:
   var X=s*8.6
   part(map,'wood',X,.46,-2,2.7,.92,1.32)
   for v in [-1,1]:part(map,'wood',X+v*1.17,1.4,-2,.12,2.8,.13)
   for j in 5:part(map,'silk' if j%2==0 else 'wood',X-1.2+j*.6,2.55,-2,.6,.15,2.4).rotation.x=.23
func sprite():
 var a=Sprite3D.new()
 add_child(a)
 a.texture=atlas
 a.hframes=32
 a.vframes=36
 a.pixel_size=.039
 a.offset.y=24
 a.billboard=BaseMaterial3D.BILLBOARD_FIXED_Y
 a.texture_filter=BaseMaterial3D.TEXTURE_FILTER_NEAREST
 a.alpha_cut=SpriteBase3D.ALPHA_CUT_DISCARD
 a.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_ON
 return a
func _process(dt):
 clock+=dt
 var state={"zone":0,"x":0,"z":0,"zoom":1,"battle":false,"actors":[[0,0,0,0,false,1]]}
 if bridge:
  if not bridge.rpgFrame:return
  state=JSON.parse_string(bridge.rpgFrame)
  bridge.rpgReady=true
 if zone!=int(state.zone):build(int(state.zone))
 var look=Vector3(state.x,1.05,state.z)
 var shift=Vector3(-2,4.8,12.4) if state.battle else Vector3(0,5.45,12.2)
 var pos=look+shift*float(state.zoom)
 if camera.position.length()<1:camera.position=pos
 camera.position=camera.position.lerp(pos,1-exp(-dt*4))
 camera.look_at(camera.position-shift)
 back.position.x=camera.position.x*.77
 for i in actors:actors[i].visible=false
 for i in state.actors.size():
  var item=state.actors[i]
  if not actors.has(i):actors[i]=sprite()
  var a=actors[i]
  a.visible=true
  a.position=Vector3(item[1],.035,item[2])
  var mode=int(item[3])
  a.frame_coords=Vector2i(mode%4*8+int(item[5])%8,int(item[0])*3+floori(mode/4.0))
  a.flip_h=item[4]
  if i==0 and mode in [1,2,10,11] and int(item[5])/4!=prev_step:
   prev_step=int(item[5])/4
   for n in 4:
    var puff=Sprite3D.new()
    puff.texture=halo_tex
    puff.pixel_size=.005
    puff.modulate=Color(1,1,.93,.75)
    puff.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
    map.add_child(puff)
    puff.position=a.position+Vector3(randf_range(-.26,.26),.06,randf_range(0,.3))
    dust.append(puff)
 for u in dust.duplicate():
  u.position.y+=dt*.7
  u.modulate.a-=dt*2
  if u.modulate.a<.05:
   dust.erase(u)
   u.queue_free()
 for j in motes.size():
  var k=fmod(clock*1.25+j*.14,1.)
  motes[j].position=Vector3(-5.+.22*sin(j+clock*7),.5+k,-1.91+.21*cos(j))
  motes[j].scale=Vector3.ONE*(1.-k)*2.75
 for h in flares:h.modulate.a=.77+.15*sin(h.position.x+clock*9)
 for l in lights:l.light_energy=2.8+.46*sin(clock*11+l.position.x)+.18*sin(clock*21)
 for b in boats:
  b.position.y=sin(clock*1.6+b.position.x)*.09
  b.rotation.z=sin(clock*1.31+b.position.x)*.032
