"""Build an editable, original PBR hero model and animated GLB in Blender 4.x.
Run: blender -b --python build_core.py
"""
import bpy, math, os
from mathutils import Vector
from pathlib import Path
OUT = Path(__file__).resolve().parent
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.fps=30
scene.frame_start=1
scene.frame_end=180

def mat(name, color, metallic=0, rough=.35, emission=0, transmission=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=(*color,1)
    b.inputs['Metallic'].default_value=metallic
    b.inputs['Roughness'].default_value=rough
    b.inputs['Transmission Weight'].default_value=transmission
    b.inputs['IOR'].default_value=1.45
    b.inputs['Emission Color'].default_value=(*color,1)
    b.inputs['Emission Strength'].default_value=emission
    return m
metal=mat('Carbon | brushed alloy',(.065,.085,.112),.86,.28)
edge=mat('Titanium | anodized steel',(.22,.29,.36),.85,.26)
black=mat('Graphite | ceramic',(.026,.034,.046),.3,.42)
glass=mat('Smoked optical glass',(.24,.50,.62),.03,.15,transmission=.88)
cyan=mat('Ice cyan | lightguide',(.12,.66,.90),.2,.24,3.0)
root=bpy.data.objects.new('Computational_Core',None); scene.collection.objects.link(root)
model=[root]

def empty(name,loc=(0,0,0),parent=root):
    o=bpy.data.objects.new(name,None); scene.collection.objects.link(o); o.parent=parent; o.location=loc; model.append(o); return o
def cube(name,loc,dim,ma,parent=root,bevel=.05):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o=bpy.context.object; o.name=name; o.parent=parent; o.location=loc; o.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(ma)
    if bevel:
        b=o.modifiers.new('Precision chamfer','BEVEL'); b.width=bevel;b.segments=3
        n=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    model.append(o);return o
def line(name,a,b,r,ma,parent=root):
    v=Vector(b)-Vector(a)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=r,depth=v.length)
    o=bpy.context.object;o.name=name;o.parent=parent;o.location=(Vector(a)+Vector(b))/2
    o.rotation_euler=v.to_track_quat('Z','Y').to_euler();o.data.materials.append(ma);model.append(o);return o
# Eight independent outer blocks leave a central optical core visible.
for i,(x,y,z) in enumerate([(x,y,z) for z in (-.82,.82) for x in (-.82,.82) for y in (-.82,.82)]):
    g=empty(f'Module_{i+1:02d}',(x,y,z))
    cube('Alloy housing',(0,0,0),(1.28,1.28,1.28),metal,g,.065)
    cube('Ceramic cap',(0,0,.655),(1.13,1.13,.055),black,g,.013)
    # fine titanium and light guide edge on the outward-facing face
    sx=1 if x>0 else -1;sy=1 if y>0 else -1
    cube('Titanium trim',(sx*.644,0,.30),(.034,1.12,.09),edge,g,.012)
    cube('Cyan status strip',(sx*.663,0,.30),(.014,.72,.025),cyan,g,.005)
    cube('Titanium trim',(0,sy*.644,-.30),(1.12,.034,.09),edge,g,.012)
    cube('Cyan status strip',(0,sy*.663,-.30),(.72,.014,.025),cyan,g,.005)
    # grouped animation: assemble / exploded / assemble.
    for f,k in [(1,1),(55,1),(105,1.55),(145,1.55),(180,1)]:
        g.location=(x*k,y*k,z*k);g.keyframe_insert(data_path='location',frame=f)
core=empty('Optical_Core')
cube('Optical enclosure',(0,0,0),(1.38,1.38,1.38),glass,core,.065)
cube('Central processor',(0,0,0),(.58,.58,.58),edge,core,.035)
for k in range(5):
    z=-.48+k*.24
    cube('Circuit wafer',(0,0,z),(.96,.96,.055),black,core,.016)
    for y in [-.39,.39]:
        cube('Wafer edge',(0,y,z+.035),(.81,.025,.028),cyan,core,.004)
# Wireframe optical casing
h=.70
for axis in range(3):
    others=[j for j in range(3) if j!=axis]
    for u in (-h,h):
        for v in (-h,h):
            a=[0,0,0]; b=[0,0,0]; a[axis]=-h;b[axis]=h
            a[others[0]]=b[others[0]]=u;a[others[1]]=b[others[1]]=v
            line('Optical frame',a,b,.012,edge,core)
# Animate full model with a gentle, seamless oscillation rather than a fast spin.
for f,a in [(1,0),(55,14),(105,32),(145,18),(180,0)]:
    root.rotation_euler.z=math.radians(a);root.keyframe_insert(data_path='rotation_euler',frame=f)

# Studio setup excluded from GLB
floor=cube('Studio floor',(0,0,-2.10),(200,200,.12),black,None,0)
model.remove(floor)
def area(name,loc,power,color,size,target=(0,0,0)):
    bpy.ops.object.light_add(type='AREA',location=loc)
    o=bpy.context.object;o.name=name;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
area('Key softbox',(4,-5,7),1600,(.82,.91,1),5)
area('Cool rim',(-4,3,4),1900,(.22,.72,1),4)
area('Fill softbox',(-3,-5,1),650,(.75,.86,1),5)
area('Top strip',(0,1,7),800,(1,1,1),3)
bpy.ops.object.camera_add(location=(7.8,-10.4,7.1))
cam=bpy.context.object;cam.name='Portfolio camera';cam.rotation_euler=(Vector((0,0,-.1))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=7.6;scene.camera=cam
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.025,.032,.048,1)
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.35
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False
scene.render.resolution_x=1100;scene.render.resolution_y=850;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'computational_core.blend'))
bpy.ops.object.select_all(action='DESELECT')
for o in model:o.select_set(True)
bpy.context.view_layer.objects.active=root
bpy.ops.export_scene.gltf(filepath=str(OUT/'computational_core.glb'),export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='SCENE',export_apply=True)
scene.frame_set(1)
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(OUT.parent/'images'/'3d'/'04-blender-assembled-render.png')
bpy.ops.render.render(write_still=True)
scene.frame_set(105)
scene.render.filepath=str(OUT.parent/'images'/'3d'/'05-blender-exploded-render.png')
bpy.ops.render.render(write_still=True)
