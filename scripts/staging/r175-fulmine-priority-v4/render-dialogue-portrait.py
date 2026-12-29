import bpy, math, sys, json, statistics, time
from pathlib import Path
from mathutils import Vector, Quaternion
from bpy_extras.object_utils import world_to_camera_view
D=Path(__file__).resolve().parent; A=D/'rocket'; M=D/'motion'; role=sys.argv[-2];render_group=sys.argv[-1]; assert role in ('mira','ennio')
female=role=='mira'; prefix='f' if female else 'm'; fbx='Construction_Female_01' if female else 'Male_Adult_05'
old=json.loads(r'''{"mira":{"tips":{"work":[[66.473,114.013],[65.66,113.588],[65.094,113.167],[64.625,112.701],[64.118,112.121],[63.388,111.334],[62.348,110.241],[60.944,108.678],[59.031,106.056],[56.808,101.666],[54.909,95.97],[53.524,89.656],[52.482,83.604],[51.378,77.896],[50.437,72.3],[49.809,67.138],[49.475,62.763],[49.256,59.528],[48.709,57.472],[47.851,56.214],[47.02,55.401],[46.249,55.116],[45.469,55.231],[44.729,55.606],[43.977,56.238],[43.211,57.043],[42.455,57.908],[41.71,58.808],[41.024,59.664],[40.398,60.451],[39.829,61.2],[39.509,62.034],[39.231,62.848],[38.916,63.637],[38.695,64.312],[38.691,64.772],[38.922,64.949],[39.256,65.021],[39.494,65.149],[39.518,65.373],[39.253,65.697],[38.947,65.863],[38.751,65.841],[38.765,65.746],[39.041,65.655],[39.319,65.593],[39.464,65.684],[39.601,65.795],[39.693,65.962],[39.661,66.234],[39.688,66.412],[39.687,66.568],[39.692,66.675],[39.701,66.853],[39.693,67.157],[39.687,67.518],[39.348,67.835],[38.914,67.951],[38.343,67.882],[37.735,67.635],[37.148,67.175],[36.671,66.576],[36.355,65.96],[36.088,65.399],[35.912,65.002],[35.742,64.841],[35.591,64.781],[35.503,64.706],[35.496,64.579],[35.54,64.427],[35.6,64.237],[35.633,64.048],[35.609,63.899],[35.569,63.815],[35.515,63.742],[35.452,63.696],[35.383,63.655],[35.346,63.589],[35.329,63.527],[35.281,63.487],[35.269,63.469],[35.269,63.413],[35.308,63.345],[35.351,63.341],[35.357,63.396],[35.378,63.457],[35.398,63.544],[35.458,63.653],[35.487,63.74],[35.431,63.816],[35.319,63.882],[35.176,63.924],[34.893,64.027],[34.194,64.378],[33.343,65.038],[32.601,65.97],[32.143,67.007],[32.268,67.892],[32.565,68.489],[32.709,68.706],[32.769,68.629],[32.871,68.613],[33.063,68.767],[33.332,69.153],[33.705,70.102],[34.174,71.597],[35.2,73.148],[36.24,75.356],[37.032,75.344],[37.748,74.969],[38.136,74.81],[38.18,74.606],[38.254,74.125],[38.489,73.847],[38.923,73.82],[39.417,74.233],[40.098,75.114],[41.013,76.376],[42.074,78.015],[43.168,80.033],[44.383,82.392],[45.821,84.959],[47.454,87.61],[49.211,90.259],[51.018,92.908],[52.847,95.55],[54.668,98.116],[56.456,100.572],[58.203,102.884],[59.914,105.052],[61.58,107.049],[63.11,108.828],[64.438,110.359],[65.567,111.638],[66.491,112.651],[67.19,113.39],[67.578,113.834],[67.517,113.952],[67.28,113.969],[67.009,113.983],[66.734,113.999],[66.473,114.013]],"tool":[[72.597,127.556],[72.409,127.593],[72.199,127.615],[72.001,127.616],[71.785,127.571],[71.542,127.485],[71.212,127.336],[70.762,127.078],[70.141,126.676],[69.091,126.008],[67.727,125.108],[66.176,124.048],[64.457,122.931],[62.598,121.838],[60.587,120.81],[58.481,119.924],[56.224,119.257],[53.768,118.828],[51.131,118.591],[48.248,118.428],[45.308,117.989],[42.071,115.995],[39.175,113.668],[36.892,111.305],[35.306,109.264],[34.303,107.708],[33.573,106.576],[33.026,105.828],[32.594,105.39],[32.26,105.203],[31.973,105.132],[31.738,105.056],[31.603,104.937],[31.455,104.735],[31.321,104.547],[31.149,104.433],[30.93,104.585],[30.85,104.937],[30.717,105.22],[30.505,105.46],[30.294,105.701],[30.141,105.887],[29.996,106.003],[29.884,106.067],[29.769,106.109],[29.62,106.108],[29.466,106.051],[29.343,105.961],[29.269,105.905],[29.147,105.854],[28.981,105.828],[28.824,105.796],[28.644,105.763],[28.471,105.736],[28.282,105.716],[28.073,105.736],[27.829,105.793],[27.553,105.855],[27.238,105.894],[26.872,105.783],[26.537,105.624],[26.263,105.437],[26.053,105.238],[25.914,105.06],[25.826,104.915],[25.769,104.798],[25.709,104.705],[25.654,104.643],[25.633,104.721],[25.764,104.958],[26.187,105.363],[27.105,105.999],[28.633,107.096],[29.763,107.561],[30.232,107.625],[30.295,107.526],[30.319,107.402],[30.331,107.285],[30.291,107.211],[30.22,107.178],[30.133,107.154],[30.014,107.115],[29.926,107.058],[29.88,107.063],[29.846,107.114],[29.829,107.185],[29.834,107.286],[29.816,107.404],[29.752,107.529],[29.699,107.641],[29.63,107.742],[29.542,107.838],[29.299,107.712],[28.344,107.632],[27.263,107.567],[25.971,106.292],[24.87,105.021],[24.061,103.919],[23.572,103.147],[23.404,102.855],[23.212,102.727],[23.053,102.55],[22.952,102.304],[22.904,101.968],[22.904,101.516],[22.916,101.022],[23.049,100.494],[23.308,99.889],[23.631,99.289],[24.045,98.712],[24.55,98.193],[25.171,97.771],[25.957,97.499],[27.291,97.731],[28.82,97.919],[30.299,98.047],[31.71,98.232],[33.014,98.521],[34.089,98.889],[34.929,99.288],[35.43,99.488],[35.849,99.759],[36.303,100.411],[36.821,101.418],[37.497,102.848],[38.578,104.773],[40.202,107.191],[42.338,110.066],[44.941,113.27],[48.033,116.549],[51.526,119.562],[55.183,122.053],[58.72,123.935],[61.966,125.31],[64.808,126.294],[66.934,126.624],[68.806,126.935],[70.332,127.197],[71.457,127.406],[72.209,127.567],[72.694,127.694],[72.939,127.774],[72.982,127.793],[72.857,127.744],[72.696,127.667],[72.595,127.605],[72.542,127.559],[72.597,127.556]],"cart":[[38.945,86.838],[38.829,87.322],[38.723,87.807],[38.631,88.318],[38.555,88.879],[38.508,89.626],[38.49,90.437],[38.502,91.25],[38.541,92.003],[38.608,92.648],[38.688,93.188],[38.773,93.605],[38.853,93.876],[38.898,93.819],[38.919,93.546],[38.923,93.09],[38.917,92.486],[38.896,91.737],[38.872,90.946],[38.848,90.139],[38.825,89.347],[38.793,88.66],[38.763,88.11],[38.734,87.734],[38.703,87.565],[38.656,87.788],[38.608,88.242],[38.561,88.884],[38.522,89.672],[38.481,90.556],[38.465,91.469],[38.477,92.394],[38.52,93.311],[38.579,94.115],[38.602,94.695],[38.602,95.127],[38.537,95.225],[38.438,94.933],[38.358,94.484],[38.299,93.894],[38.261,93.178],[38.246,92.312],[38.264,91.404],[38.31,90.462],[38.384,89.494],[38.486,88.541],[38.617,87.673],[38.738,87.163]]},"contacts":{"work":{"first":32,"last":113,"track":[[39.231,62.848],[39.494,65.149],[39.041,65.655],[39.688,66.412],[39.348,67.835],[36.355,65.96],[35.496,64.579],[35.515,63.742],[35.269,63.469],[35.398,63.544],[34.893,64.027],[32.565,68.489],[33.705,70.102],[38.136,74.81],[38.489,73.847]],"brace":[[58.222,57.017],[58.091,57.941],[56.264,63.1],[55.159,64.309],[53.901,62.017],[56.219,63.412],[57.959,74.066]],"check":73},"tool":{"first":33,"last":118,"bolts":[[23.053,102.55],[34.089,98.889]],"indices":[101,118],"brace":[[63.406,97.882],[60.553,95.681],[63.102,95.948],[60.347,93.088],[60.276,102.496],[55.08,98.436],[68.877,100.518]]}}},"ennio":{"tips":{"kneel":[[55.723,156.828],[55.651,156.45],[55.206,155.982],[54.559,155.453],[54.173,155.034],[53.722,154.825],[52.931,154.622],[51.493,153.985],[49.564,152.416],[47.694,149.896],[46.345,147.34],[45.433,145.522],[44.798,144.525],[44.45,144.083],[44.371,143.963],[44.467,143.909],[44.427,143.978],[44.318,144.106],[44.08,144.213],[43.566,144.25],[43.075,144.321],[42.769,144.447],[42.663,144.519],[42.684,144.524],[42.748,144.532],[42.918,144.606],[43.255,144.7],[43.666,144.688],[43.992,144.493],[44.148,144.143],[44.351,143.806],[44.706,143.571],[45.049,143.403],[45.273,143.301],[45.376,143.186],[45.517,143.009],[45.775,142.851],[46,142.704],[46.155,142.602],[46.18,142.522],[46.201,142.419],[46.198,142.283],[46.242,142.195],[46.319,142.133],[46.415,142.065],[46.418,142.072],[46.317,142.159],[46.219,142.226],[46.241,142.209],[46.326,142.209],[46.337,142.296],[46.346,142.373],[46.432,142.353],[46.536,142.346],[46.567,142.462],[46.575,142.59],[46.612,142.681],[46.575,142.799],[46.574,142.897],[46.63,142.964],[46.741,143.029],[46.761,143.056],[46.645,143.006],[46.22,142.773],[45.423,142.28],[44.427,141.49],[43.696,140.481],[43.568,139.435],[43.848,138.374],[43.963,137.431],[44.103,136.772],[44.205,136.297],[44.277,136.057],[44.176,136.177],[43.846,136.662],[43.542,137.768],[43.428,138.692],[43.573,139.441],[43.772,140.227],[43.856,141.051],[43.926,141.731],[43.984,142.285],[44.019,142.854],[43.898,143.51],[43.744,144.115],[43.724,144.339],[44.01,144.539],[44.38,145.11],[44.767,146.51],[45.334,148.864],[46.408,151.876],[48.004,154.755],[49.702,156.628],[51.072,157.447],[51.915,157.641],[52.355,157.579],[52.59,157.485],[52.67,157.454],[52.609,157.449],[52.49,157.483]],"work":[[58.511,116.519],[58.544,116.343],[58.538,116.136],[58.528,115.908],[58.496,115.655],[58.45,115.374],[58.418,115.074],[58.385,114.748],[58.389,114.404],[58.356,113.859],[58.165,113.06],[57.825,111.996],[57.445,110.653],[56.965,108.912],[56.266,106.723],[55.243,104],[53.819,100.622],[52.302,96.671],[51.006,92.508],[50.061,88.261],[49.589,83.995],[49.555,79.868],[49.879,75.904],[50.422,72.129],[50.949,68.78],[51.543,65.898],[52.233,63.549],[52.698,62.002],[52.781,61.305],[52.425,61.336],[52.084,61.861],[52.039,62.466],[52,63.19],[51.75,62.923],[51.521,62.821],[51.844,62.839],[52.285,62.96],[52.74,63.36],[53.165,63.873],[53.503,64.523],[53.692,65.059],[53.664,65.365],[53.367,65.617],[53.025,65.863],[52.704,66.152],[52.425,66.392],[52.199,66.545],[52.069,66.564],[51.936,66.536],[51.804,66.53],[51.671,66.557],[51.52,66.617],[51.386,66.723],[51.32,66.781],[51.319,66.864],[51.412,66.93],[51.527,66.894],[51.589,66.772],[51.56,66.563],[51.516,66.577],[51.706,66.86],[52.36,67.068],[53.197,67.074],[53.745,66.614],[54.716,65.532],[55.813,64.228],[56.811,62.837],[56.927,62.988],[55.551,63.205],[52.94,63.823],[49.886,65.107],[47.55,67.864],[46.955,69.718],[46.736,70.077],[46.15,69.877],[45.681,69.61],[45.379,69.152],[45.307,69.12],[45.308,69.444],[45.353,70.102],[45.356,70.72],[45.38,71.17],[45.408,71.486],[45.42,71.795],[45.494,71.87],[45.561,71.656],[45.586,71.515],[45.643,71.373],[45.716,71.055],[45.745,70.81],[45.758,70.662],[45.779,70.542],[45.85,70.422],[45.943,70.355],[45.964,70.268],[45.914,69.833],[45.759,68.866],[45.579,67.506],[45.398,66.363],[45.699,66.315],[46.062,66.018],[47.112,65.285],[48.784,64.404],[50.886,63.658],[53.076,63.264],[54.439,63.64],[55.316,64.107],[55.639,64.324],[55.813,64.409],[55.9,64.56],[55.924,64.721],[55.926,64.807],[55.548,64.846],[54.762,64.875],[53.802,65.079],[52.628,65.684],[51.307,66.433],[50.025,67.165],[48.658,67.71],[47.409,68.16],[47.037,68.458],[46.651,68.903],[46.282,69.468],[45.852,70.224],[45.363,71.754],[44.974,73.659],[44.714,74.566],[44.508,75.435],[44.251,76.535],[44.155,78.166],[44.122,80.186],[44.061,82.69],[44.183,85.64],[44.438,88.693],[44.897,91.892],[45.647,95.068],[46.492,97.864],[47.5,100.578],[48.676,103.198],[50.016,105.719],[51.482,108.066],[53.02,110.227],[54.52,112.124],[55.877,113.684],[56.927,114.816],[57.616,115.553],[57.961,115.924],[58.029,116.022],[58.051,116.098],[58.134,116.208],[58.303,116.354],[58.511,116.519]],"tool":[[64.424,129.595],[64.174,129.461],[63.916,129.298],[63.624,129.103],[63.345,128.895],[63.129,128.702],[62.942,128.506],[62.785,128.299],[62.646,128.081],[62.441,127.81],[62.148,127.518],[61.782,127.223],[61.294,126.91],[60.616,126.552],[59.736,126.147],[58.643,125.702],[57.291,125.204],[55.645,124.652],[53.664,123.997],[51.318,123.2],[48.65,122.18],[45.864,120.979],[43.131,118.97],[40.575,116.436],[38.43,113.917],[36.735,111.592],[35.429,109.583],[34.445,107.946],[33.694,106.628],[33.072,105.565],[32.523,104.701],[32.011,103.977],[31.492,103.346],[31.171,102.175],[30.558,101.167],[30.095,100.62],[29.684,100.196],[29.352,99.89],[29.128,99.768],[29.004,99.787],[28.996,99.918],[29.036,100.191],[29.059,100.632],[29.038,101.302],[28.994,102.208],[28.966,103.218],[29.005,104.146],[29.114,104.91],[29.184,105.429],[29.157,105.703],[29.038,105.803],[28.907,105.757],[28.869,105.634],[29.002,105.506],[29.432,105.375],[30.089,105.251],[30.788,105.194],[31.465,105.237],[31.996,105.259],[32.187,105.264],[32.189,105.262],[32.214,105.163],[32.286,104.986],[32.499,104.844],[32.628,104.785],[32.595,104.836],[32.497,104.868],[32.413,104.929],[32.257,105.005],[32.065,105.096],[31.863,105.229],[31.694,105.376],[31.571,105.573],[31.456,105.64],[31.387,105.651],[31.453,105.638],[31.594,105.605],[31.648,105.532],[31.679,105.466],[31.652,105.397],[31.552,105.29],[31.409,105.126],[31.235,104.961],[31.098,104.86],[30.974,104.787],[30.872,104.736],[30.762,104.72],[30.669,104.724],[30.596,104.664],[30.512,104.489],[30.425,104.234],[30.288,103.915],[30.212,103.516],[30.275,102.845],[30.393,101.853],[30.638,101.057],[31.152,100.658],[31.801,100.431],[32.465,100.195],[33.038,100.002],[32.552,100.297],[31.29,101.071],[29.553,102.15],[27.634,103.365],[25.796,104.55],[24.261,105.555],[23.213,106.247],[22.825,106.505],[23.292,106.491],[23.724,106.359],[24.1,106.151],[24.427,105.913],[24.767,105.629],[25.113,105.417],[25.489,105.243],[25.933,105.08],[26.513,104.884],[27.191,104.55],[27.826,104.003],[28.43,103.224],[29.094,102.361],[29.924,101.702],[30.936,101.381],[32.137,101.372],[31.612,101.937],[33.035,103.647],[34.478,105.134],[35.419,106.704],[36.439,108.878],[37.668,111.534],[39.209,114.549],[41.241,117.804],[43.805,121.095],[46.743,123.58],[50.011,125.797],[53.185,127.447],[55.888,128.443],[58.042,128.97],[59.698,129.188],[60.924,129.209],[61.716,129.116],[62.148,128.975],[62.382,128.857],[62.509,128.806],[62.592,128.829],[62.681,128.887],[62.793,128.957],[62.965,129.038],[63.268,129.156],[63.651,129.309],[64.046,129.458],[64.424,129.595]]},"contacts":{"kneel":{"first":16,"last":83,"bolts":[[42.918,144.606],[44.176,136.177]],"indices":[25,73],"brace":[[67.907,148.085],[67.882,147.785],[64.377,142.563],[63.406,142.973],[63.702,143.308],[68.362,139.85],[69.241,145.181]]},"work":{"first":34,"last":121,"track":[[51.521,62.821],[53.664,65.365],[51.936,66.536],[51.412,66.93],[53.197,67.074],[52.94,63.823],[45.379,69.152],[45.42,71.795],[45.758,70.662],[45.579,67.506],[53.076,63.264],[55.926,64.807],[48.658,67.71],[46.651,68.903]],"brace":[[63.714,66.582],[62.846,69.074],[61.673,69.555],[61.177,70.412],[60.778,70.765],[62.109,65.799],[62.255,70.735]],"check":78},"tool":{"first":34,"last":121,"bolts":[[32.465,100.195],[23.213,106.247]],"indices":[98,106],"brace":[[59.376,103.11],[60.038,101.455],[58.428,97.956],[57.928,97.252],[58.462,97.702],[54.583,99.804],[57.245,99.156]]}}}}''')[role]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.fbx(filepath=str(A/(fbx+'.fbx')))
target=next(o for o in bpy.data.objects if o.type=='ARMATURE')
skin=next(o for o in bpy.data.objects if o.type=='MESH')
target.animation_data_clear();scene=bpy.context.scene
if female:
 import bmesh
 before=set(bpy.data.objects);bpy.ops.import_scene.fbx(filepath=str(A/('Female_Adult_04'+'.fbx')))
 donorObjs=set(bpy.data.objects)-before
 donorRig=next(o for o in donorObjs if o.type=='ARMATURE')
 donor=next(o for o in donorObjs if o.type=='MESH')
 for k in ('Bip01 Head','Bip01 Neck'):
  assert ((target.matrix_world@target.data.bones[k].head_local)-(donorRig.matrix_world@donorRig.data.bones[k].head_local)).length<.004,k
 def keep(obj,fn):
  bm=bmesh.new();bm.from_mesh(obj.data)
  bmesh.ops.delete(bm,geom=[f for f in bm.faces if not fn(obj.data.materials[f.material_index].name)],context='FACES')
  bm.to_mesh(obj.data);bm.free();obj.data.update()
 keep(skin,lambda n:not(n.endswith('_head') or n.endswith('_helmet') or n.endswith('_opacity')))
 keep(donor,lambda n:n.endswith('_head') or n.endswith('_opacity'))
 for mod in list(donor.modifiers):donor.modifiers.remove(mod)
 mw=donor.matrix_world.copy();donor.parent=None;donor.matrix_world=mw
 bpy.ops.object.select_all(action='DESELECT');skin.select_set(True);donor.select_set(True);bpy.context.view_layer.objects.active=skin;bpy.ops.object.join()
 bpy.data.objects.remove(donorRig,do_unlink=True)

import bmesh
for mat in skin.data.materials:
 if mat.name.endswith('_helmet'):
  bm=bmesh.new();bm.from_mesh(skin.data);bmesh.ops.delete(bm,geom=[p for p in bm.faces if p.material_index==list(skin.data.materials).index(mat)],context='FACES');bm.to_mesh(skin.data);bm.free();continue
 name=mat.name.split('.')[0];nodes=mat.node_tree.nodes;links=mat.node_tree.links;p=nodes.get('Principled BSDF')
 for n in list(nodes):
  if n!=p and n.type!='OUTPUT_MATERIAL':nodes.remove(n)
 color=nodes.new('ShaderNodeTexImage');authored=A/('fulmine-mira-f101-final.png' if name.endswith('_body') else 'fulmine-mira-f004-head.png');color.image=bpy.data.images.load(str(authored if female and (name.endswith('_body') or name=='f004_head') else A/'fulmine-ennio-m009-final.png' if not female and name=='m009_body' else A/(name+'_color.tga')),check_existing=True);color.image.colorspace_settings.name='sRGB';color.interpolation='Linear';links.new(color.outputs['Color'],p.inputs['Base Color'])
 p.inputs['Roughness'].default_value=.72 if name.endswith('_head') else .76;p.inputs['Specular IOR Level'].default_value=.20 if name.endswith('_head') else .22
 if name.endswith('_opacity'):
  mat.surface_render_method='DITHERED'
  if name=='m002_opacity':p.inputs['Alpha'].default_value=0.
  else:links.new(color.outputs['Alpha'],p.inputs['Alpha'])
 if (A/(name+'_normal.tga')).exists():
  tx=nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(str(A/(name+'_normal.tga')),check_existing=True);tx.image.colorspace_settings.name='Non-Color';n=nodes.new('ShaderNodeNormalMap');n.inputs['Strength'].default_value=.85 if name.endswith('_head') else .82;links.new(tx.outputs['Color'],n.inputs['Color']);links.new(n.outputs['Normal'],p.inputs['Normal'])
 if not name.endswith('_body'):continue
 authored=A/(('central-fulmine-crediti' if female else 'central-fulmine-energia')+'-'+name+'_scifi.png')
 if not authored.exists():
  assert not any(poly.material_index==list(skin.data.materials).index(mat) for poly in skin.data.polygons),authored
  continue
 color.image=bpy.data.images.load(str(authored),check_existing=True)
 p.inputs['Roughness'].default_value=.73;p.inputs['Specular IOR Level'].default_value=.25
 tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(authored.with_name(authored.stem+'-height.png')),check_existing=True);tex.image.colorspace_settings.name='Non-Color'
 bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.25;bump.inputs['Distance'].default_value=.005;links.new(tex.outputs['Color'],bump.inputs['Height'])
 if p.inputs['Normal'].is_linked:
  prev=p.inputs['Normal'].links[0].from_socket;links.new(prev,bump.inputs['Normal'])
 links.new(bump.outputs['Normal'],p.inputs['Normal'])
 mask=nodes.new('ShaderNodeTexImage');mask.image=bpy.data.images.load(str(authored.with_name(authored.stem+'-plate.png')),check_existing=True);mask.image.colorspace_settings.name='Non-Color'
 rough=nodes.new('ShaderNodeMapRange');rough.inputs['From Min'].default_value=0.;rough.inputs['From Max'].default_value=1.;rough.inputs['To Min'].default_value=.80;rough.inputs['To Max'].default_value=.48;links.new(mask.outputs['Color'],rough.inputs['Value']);links.new(rough.outputs['Result'],p.inputs['Roughness'])
 metal=nodes.new('ShaderNodeMath');metal.operation='MULTIPLY';links.new(mask.outputs['Color'],metal.inputs[0]);metal.inputs[1].default_value=.22;links.new(metal.outputs[0],p.inputs['Metallic'])

scene.render.fps=24;scene.render.resolution_x=480;scene.render.resolution_y=576;scene.render.resolution_percentage=100
# Licensed source motion from its original sex-specific Rocketbox FBX.
targetRest={b.name:(target.matrix_world@b.matrix_local).to_quaternion() for b in target.data.bones}
rig=bpy.data.objects.new('Stage placement',None);bpy.context.collection.objects.link(rig)
for o in [target,skin]:
 if o.parent==target:continue
 mw=o.matrix_world.copy();o.parent=rig;o.matrix_world=mw
for b in target.pose.bones:b.rotation_mode='QUATERNION';b.location=(0,0,0);b.scale=(1,1,1)
sources={}
names=['walk_neutral_01','work_mid','work_table','idle_neutral_01','turn_left_180','turn_right_180']
if not female:names+=['crouch_gestic','crouch_in','crouch_out']
for name in names:
 f=M/(prefix+'_'+name+'.max.fbx')
 if not f.exists():
  if name=='idle_neutral_01':continue
  raise FileNotFoundError(f)
 before=set(bpy.data.objects);acts=set(bpy.data.actions);bpy.ops.import_scene.fbx(filepath=str(f))
 added=set(bpy.data.objects)-before
 arm=next((x for x in added if x.type=='ARMATURE' and x.animation_data and x.animation_data.action),None)
 if arm is None:
  arm=next(x for x in added if x.type=='ARMATURE')
  new=list(set(bpy.data.actions)-acts);assert new,(name,'no action')
  arm.animation_data_create();arm.animation_data.action=new[0]
 act=arm.animation_data.action
 if arm.animation_data:arm.animation_data.use_nla=False
 for x in added:
  if x.type=='MESH':x.hide_render=True
 rest={b.name:(arm.matrix_world@b.matrix_local).to_quaternion() for b in arm.data.bones}
 matched=len(set(rest)&set(targetRest))
 assert matched>20,(name,matched,list(rest)[:12])
 sources[name]=(arm,act,rest)
 print('SOURCE',name,act.name,list(act.frame_range),'matched',matched,flush=True)
bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=1.98 if female else 2.12
center=.86 if female else .92;cam.location=(0,-6,center+.86);cam.rotation_euler=(Vector((0,0,center))-cam.location).to_track_quat('-Z','Y').to_euler()
bpy.context.view_layer.update()
fr=cam.data.view_frame(scene=scene);xmin=min(v.x for v in fr);xmax=max(v.x for v in fr);ymin=min(v.y for v in fr);ymax=max(v.y for v in fr)
C=cam.matrix_world.copy();Ci=C.inverted()
commonRest=sources.get('idle_neutral_01',sources['walk_neutral_01'])[2]
for name,(_,_,rest) in sources.items():
 print('REST_DIFFERENCE',name,{k:round(math.degrees(commonRest[k].rotation_difference(rest[k]).angle),2) for k in ('Bip01 Pelvis','Bip01 L Thigh','Bip01 L Calf','Bip01 Spine') if k in rest and k in commonRest},flush=True)
def desired(name,t):
 arm,act,rest=sources[name];rest=commonRest;arm.animation_data.action=act;a,b=act.frame_range;f=a+(b-a)*max(0,min(1,t));scene.frame_set(int(f),subframe=f-int(f));bpy.context.view_layer.update()
 q={x.name:(arm.matrix_world@x.matrix).to_quaternion() for x in arm.pose.bones}
 return {k:q[k]@rest[k].inverted()@v for k,v in targetRest.items() if k in q and k in rest}
def blend(a,b,t):return {k:a[k].slerp(b.get(k,a[k]),max(0,min(1,t))) for k in a}

# Proven R157/R152 native whole-body locomotion source. Unlike the FBX
# motion-only files, its bind orientation is the verified neutral standing
# skeleton and its walk/idle/pivot poses never splay the arms into T-pose.
before=set(bpy.data.objects);priorActions=set(bpy.data.actions);bpy.ops.import_scene.gltf(filepath=str(A/'native.glb'))
nativeActions=list(set(bpy.data.actions)-priorActions);print('NATIVE_ACTIONS',[a.name for a in nativeActions],flush=True)
added=set(bpy.data.objects)-before
nativeRig=next(o for o in added if o.type=='ARMATURE')
nativeRig.animation_data.use_nla=False
for o in added:
 if o.type=='MESH':o.hide_render=True
nativeRest={b.name:(nativeRig.matrix_world@b.matrix_local).to_quaternion() for b in nativeRig.data.bones}
def nativeDesired(name,t):
 act=next((a for a in nativeActions if a.name==name or a.name.startswith(name+'_')),None)
 assert act is not None,(name,[a.name for a in nativeActions])
 nativeRig.animation_data.action=act;a,b=act.frame_range;f=a+(b-a)*max(0,min(1,t));scene.frame_set(int(f),subframe=f-int(f));bpy.context.view_layer.update()
 q={x.name:(nativeRig.matrix_world@x.matrix).to_quaternion() for x in nativeRig.pose.bones}
 return {k:q[k]@nativeRest[k].inverted()@v for k,v in targetRest.items() if k in q and k in nativeRest}

idle=nativeDesired('walk_start',0)
yaw=lambda d:-math.pi*d/4
def mesh_vertices():
 dep=bpy.context.evaluated_depsgraph_get();o=skin.evaluated_get(dep);m=o.to_mesh();a=[o.matrix_world@v.co for v in m.vertices];o.to_mesh_clear();return a
def transfer(q,y):
 rig.rotation_euler.z=0;rig.location=(0,0,0);bpy.context.view_layer.update()
 for b in target.pose.bones:
  if b.name not in q:continue
  r=targetRest[b.name];p=b.parent
  if p is None:basis=r.inverted()@q[b.name]
  else:
   pr=targetRest[p.name];pp=q.get(p.name,pr);local=pr.inverted()@r;basis=local.inverted()@pp.inverted()@q[b.name]
  b.rotation_quaternion=basis.normalized()
 rig.rotation_euler.z=y;bpy.context.view_layer.update()
 v=mesh_vertices();minz=min(p.z for p in v);pelv=target.matrix_world@target.pose.bones['Bip01 Pelvis'].head
 rig.location=(-pelv.x,-pelv.y,-minz);bpy.context.view_layer.update()
def ground_shift():
 v=mesh_vertices();bottom=max((1-world_to_camera_view(scene,cam,p).y)*192 for p in v)
 return 191.0-bottom
def endpoint(side,tool=False):
 b=target.pose.bones['Bip01 '+side+' Hand'];p=target.matrix_world@b.tail
 if tool:p+=(target.matrix_world@b.matrix).to_quaternion()@Vector((0,.151,0))
 return p
def project(p,shift):
 q=world_to_camera_view(scene,cam,p);return (q.x*160,(1-q.y)*192+shift)
def whead(b):return target.matrix_world@b.head
def wrot(b):return (target.matrix_world@b.matrix).to_quaternion()
def setworld(b,q):
 arm=target.matrix_world.to_quaternion().inverted()@q
 rest=b.bone.matrix_local.to_quaternion()
 if b.parent:
  loc=b.parent.bone.matrix_local.to_quaternion().inverted()@rest
  basis=loc.inverted()@b.parent.matrix.to_quaternion().inverted()@arm
 else:basis=rest.inverted()@arm
 b.rotation_quaternion=basis.normalized();bpy.context.view_layer.update()
def align(b,old,new):
 if old.length<1e-8 or new.length<1e-8:return
 delta=old.normalized().rotation_difference(new.normalized());setworld(b,delta@wrot(b))
def lean(amount):
 axis=C.to_3x3()@Vector((0,0,1))
 for bone,factor in [('Bip01 Spine',.65),('Bip01 Spine1',.35)]:
  b=target.pose.bones.get(bone)
  if b:setworld(b,Quaternion(axis,math.radians(amount*factor))@wrot(b))

def curlGrip(side,tgt,shift,strength=1.0):
 hand=target.pose.bones['Bip01 '+side+' Hand']
 root=lambda f:target.pose.bones.get('Bip01 '+side+' Finger'+str(f))
 index,pinky=root(1),root(4)
 for f in range(5):
  b=root(f)
  if b:
   for q in [b]+list(b.children_recursive):
    if 'Finger' in q.name and 'Nub' not in q.name:q.rotation_quaternion=Quaternion()
 bpy.context.view_layer.update()
 forward=(wrot(hand)@Vector((0,1,0))).normalized()
 lateral=whead(index)-whead(pinky)
 normal=forward.cross(lateral).normalized()
 down=(C.to_3x3()@Vector((0,-1,0))).normalized()
 want=(down-forward*down.dot(forward)).normalized()
 if normal.dot(want)<0:normal=-normal
 angle=math.atan2(forward.dot(normal.cross(want)),normal.dot(want))
 setworld(hand,Quaternion(forward,angle)@wrot(hand))
 # Cylindrical grasp. Curl in the actual palm flexion plane, no fingertips
 # chasing unrelated 2D points. Thumb rotates into opposition across the bar.
 forward=(wrot(hand)@Vector((0,1,0))).normalized()
 down=(down-forward*down.dot(forward)).normalized()
 flex=forward.cross(down).normalized()
 for f in range(5):
  bone=root(f);chain=[]
  while bone and len(chain)<3:
   chain.append(bone);bone=next((x for x in bone.children if 'Finger' in x.name and 'Nub' not in x.name),None)
  if not chain:continue
  if f==0:
   base=whead(chain[0]);fwd=(target.matrix_world@chain[0].tail-base).normalized()
   oppose=(forward*.6+down*.45+lateral.normalized()*(.65 if side=='L' else -.65)).normalized()
   axis=fwd.cross(oppose)
   if axis.length<.05:axis=flex
   axis.normalize()
   for b,v in zip(chain,[37,34,26]):setworld(b,Quaternion(axis,math.radians(v))@wrot(b))
  else:
   for b,v in zip(chain,[33,78,59]):setworld(b,Quaternion(flex,math.radians(v))@wrot(b))
def solve(side,tgt,shift,tool=False,weight=1,forward=False,gripDepth=None):
 up=target.pose.bones['Bip01 '+side+' UpperArm'];lo=target.pose.bones['Bip01 '+side+' Forearm'];hand=target.pose.bones['Bip01 '+side+' Hand']
 S,E,W=whead(up),whead(lo),whead(hand)
 handRot=wrot(hand);actual=endpoint(side,tool);offset=actual-W
 if tool or forward:
  oldaxis=handRot@Vector((0,1,0));newaxis=(C.to_3x3()@Vector((-1,.17,.08))).normalized()
  desiredRot=oldaxis.rotation_difference(newaxis)@handRot
  handRot=handRot.slerp(desiredRot,weight).normalized();newaxis=(handRot@Vector((0,1,0))).normalized()
  if forward:
   # True wrist roll about the contact axis, palms face the real cart grip.
   import os
   roll=float(os.environ.get('GRIP_ROLL','0'))*(1 if side=='L' else -1)
   handRot=Quaternion(newaxis,math.radians(roll))@handRot
  offset=newaxis*((target.matrix_world@hand.tail-W).length+(.151 if tool else 0))
 current=Ci@actual;sc=Ci@S;oc=Ci.to_3x3()@offset
 tx=xmin+tgt[0]/160*(xmax-xmin);ty=ymin+(1-(tgt[1]-shift)/192)*(ymax-ymin)
 tx=current.x+(tx-current.x)*weight;ty=current.y+(ty-current.y)*weight
 l1=(E-S).length;l2=(W-E).length;maxReach=l1+l2-.001
 # Orthographic target fixes screen x/y, preserve captured depth wherever reachable.
 wx,wy=tx-oc.x,ty-oc.y
 planeDist=math.hypot(wx-sc.x,wy-sc.y)
 dz=math.sqrt(max(0,maxReach*maxReach-planeDist*planeDist))
 wz=max(sc.z-dz,min(sc.z+dz,(gripDepth if gripDepth is not None else current.z)-oc.z))
 goal=C@Vector((wx,wy,wz))
 d=goal-S;dist=d.length;reach=max(abs(l1-l2)+.001,min(maxReach,dist));axis=d.normalized()
 if dist>reach:goal=S+axis*reach
 pole=(E-S)-axis*(E-S).dot(axis)
 if pole.length<1e-5:pole=axis.cross(Vector((0,0,1)))
 if pole.length<1e-5:pole=axis.cross(Vector((0,1,0)))
 pole.normalize()
 u=(l1*l1-l2*l2+reach*reach)/(2*reach);h=math.sqrt(max(0,l1*l1-u*u))
 elbow=S+axis*u+pole*h
 align(up,E-S,elbow-S)
 E2=whead(lo);W2=whead(hand);align(lo,W2-E2,goal-E2)
 setworld(hand,handRot)
 if forward:
  import os
  curlGrip(side,tgt,shift,1)
 return project(endpoint(side,tool),shift),planeDist>maxReach
def resample(a,t):
 j=max(0,min(len(a)-1,t*(len(a)-1)));i=int(j);q=a[min(i+1,len(a)-1)];p=a[i];return [p[k]+(q[k]-p[k])*(j-i) for k in (0,1)]
def taskpose(kind,i,N):
 t=i/(N-1)
 if kind=='push':return nativeDesired('walk_neutral',i/48),yaw(2)
 if kind=='kneel':return desired('crouch_gestic',.15+.45*t),yaw(3)
 # Real forward capture; use the original work_mid gesture and lower work_table spanner.
 act='work_mid' if kind=='work' else 'work_table';a=desired(act,.04+.32*t if kind=='work' else .14+.23*t)
 u=max(0,min(1,t/.18,(1-t)/.18));u=u*u*(3-2*u)
 return blend(idle,a,u),yaw(3)
def stat(kind):
 source=old['tips']['cart' if kind=='push' else kind];N=len(source)
 c=old['contacts'].get(kind);first=c['first'] if c else 0;last=c['last'] if c else N-1
 idx=set(range(first,last+1,4));idx.update([first,last]);idx.update(c.get('indices',[]) if c else [])
 rows=[]
 for i in sorted(idx):
  q,y=taskpose(kind,i,N);transfer(q,y)
  if kind=='push':lean(12)
  if kind=='tool':lean(5)
  shift=ground_shift();targetTip=source[i]
  tool=kind in ('tool','kneel')
  if kind=='push':L=[targetTip[0]-1.5,targetTip[1]-.7];R=[targetTip[0]+1.5,targetTip[1]+.7]
  else:
   L=targetTip;R=resample(c['brace'],(i-first)/max(1,last-first))
  pl,ul=solve('L',L,shift,tool,forward=kind=='push');pr,ur=solve('R',R,shift,forward=kind=='push')
  # Recompute after both limbs, no canvas trick. The old semantic anchors stay fixed.
  pl=project(endpoint('L',tool),shift);pr=project(endpoint('R'),shift)
  le=math.hypot(pl[0]-L[0],pl[1]-L[1]);re=math.hypot(pr[0]-R[0],pr[1]-R[1])
  rows.append({'frame':i,'left':round(le,3),'right':round(re,3),'unreachable':bool(ul or ur),'actualL':[round(v,3)for v in pl],'actualR':[round(v,3)for v in pr],'shift':round(shift,3)})
 return {'kind':kind,'samples':len(rows),'maxL':max(x['left']for x in rows),'maxR':max(x['right']for x in rows),'unreachable':sum(x['unreachable']for x in rows),'worst':sorted(rows,key=lambda x:max(x['left'],x['right']),reverse=True)[:5]}


# Exact historical clip ledgers and visible transition phases; these remain unchanged.
types79=json.loads(r'''{"mira":{"idle-1":{"count":16,"duration":2.4},"turn-plus-5":{"count":24,"duration":1.3,"yaw":[0,4.86,12.76,23.08,35.16,46.93,59.41,73.17,86.69,98.71,107.92,115.29,122.18,130.61,141.02,148.89,154.71,160.56,165.64,169.9,175.08,178.61,183.16,187.64],"startPhase":[0.5833333333333334,0.5625,0.5625,0.0625,0.0625,0.0625,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.020833333333333332]},"turn-minus-0":{"count":24,"duration":1.7,"yaw":[0,2.68,8.39,17.21,29.12,42.47,53.58,64.78,75.49,85.9,97.3,111,125.21,136.47,145.6,154.31,161.21,166.91,169.8,170.38,170.44,172.76,173.81,172.46],"startPhase":[0.5833333333333334,0.5625,0.08333333333333333,0.08333333333333333,0.10416666666666667,0.10416666666666667,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5416666666666666,0.0625,0.0625,0.5416666666666666,0.5833333333333334,0.6041666666666666,0.625,0.6458333333333334,0.625,0.8125,0.9166666666666666,0.9375,0.9791666666666666,0.020833333333333332]},"turn-minus-5":{"count":24,"duration":1.7,"yaw":[0,2.68,8.39,17.21,29.12,42.47,53.58,64.78,75.49,85.9,97.3,111,125.21,136.47,145.6,154.31,161.21,166.91,169.8,170.38,170.44,172.76,173.81,172.46],"startPhase":[0.5833333333333334,0.5625,0.08333333333333333,0.08333333333333333,0.10416666666666667,0.10416666666666667,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5416666666666666,0.0625,0.0625,0.5416666666666666,0.5833333333333334,0.6041666666666666,0.625,0.6458333333333334,0.625,0.8125,0.9166666666666666,0.9375,0.9791666666666666,0.020833333333333332]},"turn-minus-7":{"count":24,"duration":1.7,"yaw":[0,2.68,8.39,17.21,29.12,42.47,53.58,64.78,75.49,85.9,97.3,111,125.21,136.47,145.6,154.31,161.21,166.91,169.8,170.38,170.44,172.76,173.81,172.46],"startPhase":[0.5833333333333334,0.5625,0.08333333333333333,0.08333333333333333,0.10416666666666667,0.10416666666666667,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5416666666666666,0.0625,0.0625,0.5416666666666666,0.5833333333333334,0.6041666666666666,0.625,0.6458333333333334,0.625,0.8125,0.9166666666666666,0.9375,0.9791666666666666,0.020833333333333332]},"idle-3":{"count":16,"duration":2.4},"turn-plus-1":{"count":24,"duration":1.3,"yaw":[0,4.86,12.76,23.08,35.16,46.93,59.41,73.17,86.69,98.71,107.92,115.29,122.18,130.61,141.02,148.89,154.71,160.56,165.64,169.9,175.08,178.61,183.16,187.64],"startPhase":[0.5833333333333334,0.5625,0.5625,0.0625,0.0625,0.0625,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.020833333333333332]},"walk-3":{"count":48,"duration":1.2},"cart-release":{"count":96,"duration":0.55},"turn-minus-1":{"count":24,"duration":1.7,"yaw":[0,2.68,8.39,17.21,29.12,42.47,53.58,64.78,75.49,85.9,97.3,111,125.21,136.47,145.6,154.31,161.21,166.91,169.8,170.38,170.44,172.76,173.81,172.46],"startPhase":[0.5833333333333334,0.5625,0.08333333333333333,0.08333333333333333,0.10416666666666667,0.10416666666666667,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5416666666666666,0.0625,0.0625,0.5416666666666666,0.5833333333333334,0.6041666666666666,0.625,0.6458333333333334,0.625,0.8125,0.9166666666666666,0.9375,0.9791666666666666,0.020833333333333332]},"turn-minus-6":{"count":24,"duration":1.7,"yaw":[0,2.68,8.39,17.21,29.12,42.47,53.58,64.78,75.49,85.9,97.3,111,125.21,136.47,145.6,154.31,161.21,166.91,169.8,170.38,170.44,172.76,173.81,172.46],"startPhase":[0.5833333333333334,0.5625,0.08333333333333333,0.08333333333333333,0.10416666666666667,0.10416666666666667,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5416666666666666,0.0625,0.0625,0.5416666666666666,0.5833333333333334,0.6041666666666666,0.625,0.6458333333333334,0.625,0.8125,0.9166666666666666,0.9375,0.9791666666666666,0.020833333333333332]},"work":{"count":142,"duration":5.916666666666667},"turn-plus-2":{"count":24,"duration":1.3,"yaw":[0,4.86,12.76,23.08,35.16,46.93,59.41,73.17,86.69,98.71,107.92,115.29,122.18,130.61,141.02,148.89,154.71,160.56,165.64,169.9,175.08,178.61,183.16,187.64],"startPhase":[0.5833333333333334,0.5625,0.5625,0.0625,0.0625,0.0625,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.020833333333333332]},"idle-6":{"count":16,"duration":2.4},"idle-5":{"count":16,"duration":2.4},"idle-7":{"count":16,"duration":2.4},"walk-0":{"count":48,"duration":1.2},"idle-0":{"count":16,"duration":2.4},"idle-4":{"count":16,"duration":2.4},"walk-5":{"count":48,"duration":1.2},"turn-minus-3":{"count":24,"duration":1.7,"yaw":[0,2.68,8.39,17.21,29.12,42.47,53.58,64.78,75.49,85.9,97.3,111,125.21,136.47,145.6,154.31,161.21,166.91,169.8,170.38,170.44,172.76,173.81,172.46],"startPhase":[0.5833333333333334,0.5625,0.08333333333333333,0.08333333333333333,0.10416666666666667,0.10416666666666667,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5416666666666666,0.0625,0.0625,0.5416666666666666,0.5833333333333334,0.6041666666666666,0.625,0.6458333333333334,0.625,0.8125,0.9166666666666666,0.9375,0.9791666666666666,0.020833333333333332]},"walk-7":{"count":48,"duration":1.2},"turn-plus-0":{"count":24,"duration":1.3,"yaw":[0,4.86,12.76,23.08,35.16,46.93,59.41,73.17,86.69,98.71,107.92,115.29,122.18,130.61,141.02,148.89,154.71,160.56,165.64,169.9,175.08,178.61,183.16,187.64],"startPhase":[0.5833333333333334,0.5625,0.5625,0.0625,0.0625,0.0625,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.020833333333333332]},"turn-plus-7":{"count":24,"duration":1.3,"yaw":[0,4.86,12.76,23.08,35.16,46.93,59.41,73.17,86.69,98.71,107.92,115.29,122.18,130.61,141.02,148.89,154.71,160.56,165.64,169.9,175.08,178.61,183.16,187.64],"startPhase":[0.5833333333333334,0.5625,0.5625,0.0625,0.0625,0.0625,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.020833333333333332]},"tool":{"count":148,"duration":6.166666666666667},"turn-plus-4":{"count":24,"duration":1.3,"yaw":[0,4.86,12.76,23.08,35.16,46.93,59.41,73.17,86.69,98.71,107.92,115.29,122.18,130.61,141.02,148.89,154.71,160.56,165.64,169.9,175.08,178.61,183.16,187.64],"startPhase":[0.5833333333333334,0.5625,0.5625,0.0625,0.0625,0.0625,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.020833333333333332]},"turn-minus-4":{"count":24,"duration":1.7,"yaw":[0,2.68,8.39,17.21,29.12,42.47,53.58,64.78,75.49,85.9,97.3,111,125.21,136.47,145.6,154.31,161.21,166.91,169.8,170.38,170.44,172.76,173.81,172.46],"startPhase":[0.5833333333333334,0.5625,0.08333333333333333,0.08333333333333333,0.10416666666666667,0.10416666666666667,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5416666666666666,0.0625,0.0625,0.5416666666666666,0.5833333333333334,0.6041666666666666,0.625,0.6458333333333334,0.625,0.8125,0.9166666666666666,0.9375,0.9791666666666666,0.020833333333333332]},"walk-2":{"count":48,"duration":1.2},"turn-plus-3":{"count":24,"duration":1.3,"yaw":[0,4.86,12.76,23.08,35.16,46.93,59.41,73.17,86.69,98.71,107.92,115.29,122.18,130.61,141.02,148.89,154.71,160.56,165.64,169.9,175.08,178.61,183.16,187.64],"startPhase":[0.5833333333333334,0.5625,0.5625,0.0625,0.0625,0.0625,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.020833333333333332]},"walk-6":{"count":48,"duration":1.2},"turn-plus-6":{"count":24,"duration":1.3,"yaw":[0,4.86,12.76,23.08,35.16,46.93,59.41,73.17,86.69,98.71,107.92,115.29,122.18,130.61,141.02,148.89,154.71,160.56,165.64,169.9,175.08,178.61,183.16,187.64],"startPhase":[0.5833333333333334,0.5625,0.5625,0.0625,0.0625,0.0625,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.020833333333333332]},"turn-minus-2":{"count":24,"duration":1.7,"yaw":[0,2.68,8.39,17.21,29.12,42.47,53.58,64.78,75.49,85.9,97.3,111,125.21,136.47,145.6,154.31,161.21,166.91,169.8,170.38,170.44,172.76,173.81,172.46],"startPhase":[0.5833333333333334,0.5625,0.08333333333333333,0.08333333333333333,0.10416666666666667,0.10416666666666667,0.5833333333333334,0.5833333333333334,0.5625,0.5625,0.5416666666666666,0.0625,0.0625,0.5416666666666666,0.5833333333333334,0.6041666666666666,0.625,0.6458333333333334,0.625,0.8125,0.9166666666666666,0.9375,0.9791666666666666,0.020833333333333332]},"walk-1":{"count":48,"duration":1.2},"idle-2":{"count":16,"duration":2.4},"push-3":{"count":48,"duration":1.2},"walk-4":{"count":48,"duration":1.2}},"ennio":{"kneel":{"count":100,"duration":4.166666666666667},"idle-1":{"count":16,"duration":2.4},"turn-plus-5":{"count":24,"duration":2.066666666666667,"yaw":[0,2.21,7.83,18.12,29.68,40.46,49.61,55.31,60.5,67.66,78.11,90.98,104.59,117.9,131.77,142.93,150.13,154.78,160.6,165.38,171.67,176.37,178.8,179.1],"startPhase":[0.041666666666666664,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.041666666666666664,0.041666666666666664,0.4375,0.4375,0.4375,0.4583333333333333,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.2916666666666667,0.375,0.3958333333333333,0.4166666666666667,0.4375,0.4791666666666667]},"turn-minus-0":{"count":24,"duration":1.6333333333333333,"yaw":[0,3.58,9.44,18.83,30.95,43.37,52.24,59.88,64.7,67.37,69.43,73.52,82.46,95.46,113.28,129.71,144.27,156.56,165.92,173.41,175.88,177.13,178.44,178.4],"startPhase":[0.041666666666666664,0.041666666666666664,0.020833333333333332,0.5208333333333334,0.5208333333333334,0.5416666666666666,0.5416666666666666,0.5208333333333334,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.020833333333333332,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.08333333333333333,0.125,0.16666666666666666,0.20833333333333334,0.2708333333333333,0.3125,0.4375,0.4791666666666667]},"turn-minus-5":{"count":24,"duration":1.6333333333333333,"yaw":[0,3.58,9.44,18.83,30.95,43.37,52.24,59.88,64.7,67.37,69.43,73.52,82.46,95.46,113.28,129.71,144.27,156.56,165.92,173.41,175.88,177.13,178.44,178.4],"startPhase":[0.041666666666666664,0.041666666666666664,0.020833333333333332,0.5208333333333334,0.5208333333333334,0.5416666666666666,0.5416666666666666,0.5208333333333334,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.020833333333333332,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.08333333333333333,0.125,0.16666666666666666,0.20833333333333334,0.2708333333333333,0.3125,0.4375,0.4791666666666667]},"turn-minus-7":{"count":24,"duration":1.6333333333333333,"yaw":[0,3.58,9.44,18.83,30.95,43.37,52.24,59.88,64.7,67.37,69.43,73.52,82.46,95.46,113.28,129.71,144.27,156.56,165.92,173.41,175.88,177.13,178.44,178.4],"startPhase":[0.041666666666666664,0.041666666666666664,0.020833333333333332,0.5208333333333334,0.5208333333333334,0.5416666666666666,0.5416666666666666,0.5208333333333334,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.020833333333333332,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.08333333333333333,0.125,0.16666666666666666,0.20833333333333334,0.2708333333333333,0.3125,0.4375,0.4791666666666667]},"idle-3":{"count":16,"duration":2.4},"turn-plus-1":{"count":24,"duration":2.066666666666667,"yaw":[0,2.21,7.83,18.12,29.68,40.46,49.61,55.31,60.5,67.66,78.11,90.98,104.59,117.9,131.77,142.93,150.13,154.78,160.6,165.38,171.67,176.37,178.8,179.1],"startPhase":[0.041666666666666664,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.041666666666666664,0.041666666666666664,0.4375,0.4375,0.4375,0.4583333333333333,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.2916666666666667,0.375,0.3958333333333333,0.4166666666666667,0.4375,0.4791666666666667]},"walk-3":{"count":48,"duration":1.2},"turn-minus-1":{"count":24,"duration":1.6333333333333333,"yaw":[0,3.58,9.44,18.83,30.95,43.37,52.24,59.88,64.7,67.37,69.43,73.52,82.46,95.46,113.28,129.71,144.27,156.56,165.92,173.41,175.88,177.13,178.44,178.4],"startPhase":[0.041666666666666664,0.041666666666666664,0.020833333333333332,0.5208333333333334,0.5208333333333334,0.5416666666666666,0.5416666666666666,0.5208333333333334,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.020833333333333332,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.08333333333333333,0.125,0.16666666666666666,0.20833333333333334,0.2708333333333333,0.3125,0.4375,0.4791666666666667]},"turn-minus-6":{"count":24,"duration":1.6333333333333333,"yaw":[0,3.58,9.44,18.83,30.95,43.37,52.24,59.88,64.7,67.37,69.43,73.52,82.46,95.46,113.28,129.71,144.27,156.56,165.92,173.41,175.88,177.13,178.44,178.4],"startPhase":[0.041666666666666664,0.041666666666666664,0.020833333333333332,0.5208333333333334,0.5208333333333334,0.5416666666666666,0.5416666666666666,0.5208333333333334,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.020833333333333332,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.08333333333333333,0.125,0.16666666666666666,0.20833333333333334,0.2708333333333333,0.3125,0.4375,0.4791666666666667]},"work":{"count":152,"duration":6.333333333333333},"turn-plus-2":{"count":24,"duration":2.066666666666667,"yaw":[0,2.21,7.83,18.12,29.68,40.46,49.61,55.31,60.5,67.66,78.11,90.98,104.59,117.9,131.77,142.93,150.13,154.78,160.6,165.38,171.67,176.37,178.8,179.1],"startPhase":[0.041666666666666664,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.041666666666666664,0.041666666666666664,0.4375,0.4375,0.4375,0.4583333333333333,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.2916666666666667,0.375,0.3958333333333333,0.4166666666666667,0.4375,0.4791666666666667]},"idle-6":{"count":16,"duration":2.4},"idle-5":{"count":16,"duration":2.4},"idle-7":{"count":16,"duration":2.4},"walk-0":{"count":48,"duration":1.2},"idle-0":{"count":16,"duration":2.4},"idle-4":{"count":16,"duration":2.4},"lower":{"count":72,"duration":3},"walk-5":{"count":48,"duration":1.2},"turn-minus-3":{"count":24,"duration":1.6333333333333333,"yaw":[0,3.58,9.44,18.83,30.95,43.37,52.24,59.88,64.7,67.37,69.43,73.52,82.46,95.46,113.28,129.71,144.27,156.56,165.92,173.41,175.88,177.13,178.44,178.4],"startPhase":[0.041666666666666664,0.041666666666666664,0.020833333333333332,0.5208333333333334,0.5208333333333334,0.5416666666666666,0.5416666666666666,0.5208333333333334,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.020833333333333332,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.08333333333333333,0.125,0.16666666666666666,0.20833333333333334,0.2708333333333333,0.3125,0.4375,0.4791666666666667]},"walk-7":{"count":48,"duration":1.2},"turn-plus-0":{"count":24,"duration":2.066666666666667,"yaw":[0,2.21,7.83,18.12,29.68,40.46,49.61,55.31,60.5,67.66,78.11,90.98,104.59,117.9,131.77,142.93,150.13,154.78,160.6,165.38,171.67,176.37,178.8,179.1],"startPhase":[0.041666666666666664,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.041666666666666664,0.041666666666666664,0.4375,0.4375,0.4375,0.4583333333333333,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.2916666666666667,0.375,0.3958333333333333,0.4166666666666667,0.4375,0.4791666666666667]},"turn-plus-7":{"count":24,"duration":2.066666666666667,"yaw":[0,2.21,7.83,18.12,29.68,40.46,49.61,55.31,60.5,67.66,78.11,90.98,104.59,117.9,131.77,142.93,150.13,154.78,160.6,165.38,171.67,176.37,178.8,179.1],"startPhase":[0.041666666666666664,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.041666666666666664,0.041666666666666664,0.4375,0.4375,0.4375,0.4583333333333333,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.2916666666666667,0.375,0.3958333333333333,0.4166666666666667,0.4375,0.4791666666666667]},"tool":{"count":152,"duration":6.333333333333333},"turn-plus-4":{"count":24,"duration":2.066666666666667,"yaw":[0,2.21,7.83,18.12,29.68,40.46,49.61,55.31,60.5,67.66,78.11,90.98,104.59,117.9,131.77,142.93,150.13,154.78,160.6,165.38,171.67,176.37,178.8,179.1],"startPhase":[0.041666666666666664,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.041666666666666664,0.041666666666666664,0.4375,0.4375,0.4375,0.4583333333333333,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.2916666666666667,0.375,0.3958333333333333,0.4166666666666667,0.4375,0.4791666666666667]},"turn-minus-4":{"count":24,"duration":1.6333333333333333,"yaw":[0,3.58,9.44,18.83,30.95,43.37,52.24,59.88,64.7,67.37,69.43,73.52,82.46,95.46,113.28,129.71,144.27,156.56,165.92,173.41,175.88,177.13,178.44,178.4],"startPhase":[0.041666666666666664,0.041666666666666664,0.020833333333333332,0.5208333333333334,0.5208333333333334,0.5416666666666666,0.5416666666666666,0.5208333333333334,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.020833333333333332,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.08333333333333333,0.125,0.16666666666666666,0.20833333333333334,0.2708333333333333,0.3125,0.4375,0.4791666666666667]},"walk-2":{"count":48,"duration":1.2},"turn-plus-3":{"count":24,"duration":2.066666666666667,"yaw":[0,2.21,7.83,18.12,29.68,40.46,49.61,55.31,60.5,67.66,78.11,90.98,104.59,117.9,131.77,142.93,150.13,154.78,160.6,165.38,171.67,176.37,178.8,179.1],"startPhase":[0.041666666666666664,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.041666666666666664,0.041666666666666664,0.4375,0.4375,0.4375,0.4583333333333333,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.2916666666666667,0.375,0.3958333333333333,0.4166666666666667,0.4375,0.4791666666666667]},"walk-6":{"count":48,"duration":1.2},"turn-plus-6":{"count":24,"duration":2.066666666666667,"yaw":[0,2.21,7.83,18.12,29.68,40.46,49.61,55.31,60.5,67.66,78.11,90.98,104.59,117.9,131.77,142.93,150.13,154.78,160.6,165.38,171.67,176.37,178.8,179.1],"startPhase":[0.041666666666666664,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.041666666666666664,0.041666666666666664,0.4375,0.4375,0.4375,0.4583333333333333,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.0625,0.0625,0.2916666666666667,0.375,0.3958333333333333,0.4166666666666667,0.4375,0.4791666666666667]},"turn-minus-2":{"count":24,"duration":1.6333333333333333,"yaw":[0,3.58,9.44,18.83,30.95,43.37,52.24,59.88,64.7,67.37,69.43,73.52,82.46,95.46,113.28,129.71,144.27,156.56,165.92,173.41,175.88,177.13,178.44,178.4],"startPhase":[0.041666666666666664,0.041666666666666664,0.020833333333333332,0.5208333333333334,0.5208333333333334,0.5416666666666666,0.5416666666666666,0.5208333333333334,0.020833333333333332,0.041666666666666664,0.041666666666666664,0.041666666666666664,0.020833333333333332,0.020833333333333332,0.020833333333333332,0.041666666666666664,0.08333333333333333,0.125,0.16666666666666666,0.20833333333333334,0.2708333333333333,0.3125,0.4375,0.4791666666666667]},"walk-1":{"count":48,"duration":1.2},"idle-2":{"count":16,"duration":2.4},"rise":{"count":67,"duration":2.7916666666666665},"walk-4":{"count":48,"duration":1.2}}}''')[role]
types80=json.loads(r'''{"mira":{"bridge-turn-minus-0-6-walk":{"count":4,"first":7,"cut":10,"targetFrame":26,"bins":null,"steps":null},"bridge-turn-minus-3-0-walk":{"count":4,"first":10,"cut":13,"targetFrame":26,"bins":null,"steps":null},"bridge-turn-minus-4-3-idle":{"count":4,"first":3,"cut":6,"targetFrame":28,"bins":null,"steps":null},"bridge-turn-minus-6-4-walk":{"count":4,"first":7,"cut":10,"targetFrame":26,"bins":null,"steps":null},"bridge-turn-plus-0-2-walk":{"count":4,"first":6,"cut":9,"targetFrame":28,"bins":null,"steps":null},"bridge-turn-plus-2-4-walk":{"count":4,"first":6,"cut":9,"targetFrame":28,"bins":null,"steps":null},"bridge-turn-plus-2-6-walk":{"count":4,"first":18,"cut":21,"targetFrame":27,"bins":null,"steps":null},"cart-bridge":{"count":144,"first":null,"cut":null,"targetFrame":null,"bins":48,"steps":3},"stop-0":{"count":64,"first":null,"cut":null,"targetFrame":null,"bins":16,"steps":4},"stop-2":{"count":64,"first":null,"cut":null,"targetFrame":null,"bins":16,"steps":4},"stop-4":{"count":64,"first":null,"cut":null,"targetFrame":null,"bins":16,"steps":4},"stop-6":{"count":64,"first":null,"cut":null,"targetFrame":null,"bins":16,"steps":4}},"ennio":{"bridge-turn-minus-0-6-walk":{"count":4,"first":10,"cut":13,"targetFrame":1,"bins":null,"steps":null},"bridge-turn-minus-2-0-walk":{"count":4,"first":10,"cut":13,"targetFrame":1,"bins":null,"steps":null},"bridge-turn-minus-2-7-walk":{"count":4,"first":13,"cut":16,"targetFrame":4,"bins":null,"steps":null},"bridge-turn-minus-3-0-walk":{"count":4,"first":13,"cut":16,"targetFrame":4,"bins":null,"steps":null},"bridge-turn-minus-4-3-idle":{"count":4,"first":2,"cut":5,"targetFrame":26,"bins":null,"steps":null},"bridge-turn-minus-4-3-walk":{"count":4,"first":2,"cut":5,"targetFrame":26,"bins":null,"steps":null},"bridge-turn-minus-6-4-walk":{"count":4,"first":10,"cut":13,"targetFrame":1,"bins":null,"steps":null},"bridge-turn-minus-7-4-walk":{"count":4,"first":13,"cut":16,"targetFrame":4,"bins":null,"steps":null},"bridge-turn-plus-0-1-walk":{"count":4,"first":3,"cut":6,"targetFrame":2,"bins":null,"steps":null},"bridge-turn-plus-0-2-walk":{"count":4,"first":8,"cut":11,"targetFrame":22,"bins":null,"steps":null},"bridge-turn-plus-1-4-walk":{"count":4,"first":12,"cut":15,"targetFrame":2,"bins":null,"steps":null},"bridge-turn-plus-2-3-idle":{"count":4,"first":3,"cut":6,"targetFrame":2,"bins":null,"steps":null},"bridge-turn-plus-2-4-walk":{"count":4,"first":8,"cut":11,"targetFrame":22,"bins":null,"steps":null},"bridge-turn-plus-2-6-walk":{"count":4,"first":19,"cut":22,"targetFrame":21,"bins":null,"steps":null},"bridge-turn-plus-3-7-walk":{"count":4,"first":19,"cut":22,"targetFrame":21,"bins":null,"steps":null},"bridge-turn-plus-4-0-walk":{"count":4,"first":19,"cut":22,"targetFrame":21,"bins":null,"steps":null},"bridge-turn-plus-7-0-walk":{"count":4,"first":3,"cut":6,"targetFrame":2,"bins":null,"steps":null},"stop-0":{"count":64,"first":null,"cut":null,"targetFrame":null,"bins":16,"steps":4},"stop-1":{"count":64,"first":null,"cut":null,"targetFrame":null,"bins":16,"steps":4},"stop-2":{"count":64,"first":null,"cut":null,"targetFrame":null,"bins":16,"steps":4},"stop-3":{"count":64,"first":null,"cut":null,"targetFrame":null,"bins":16,"steps":4},"stop-4":{"count":64,"first":null,"cut":null,"targetFrame":null,"bins":16,"steps":4},"stop-6":{"count":64,"first":null,"cut":null,"targetFrame":null,"bins":16,"steps":4},"stop-7":{"count":64,"first":null,"cut":null,"targetFrame":null,"bins":16,"steps":4}}}''')[role]
def ease(t):return t*t*(3-2*t)
def capture(y): 
 inv=Quaternion((0,0,1),-y)
 return {b.name:inv@wrot(b) for b in target.pose.bones}
def action_state(kind,i):
 N=types79['push-3' if kind=='push' else kind]['count'];q,y=taskpose(kind,i,N);transfer(q,y)
 if kind=='push':lean(12)
 if kind=='tool':lean(5)
 shift=ground_shift();src=old['tips']['cart' if kind=='push' else kind];c=old['contacts'].get(kind);first=c['first']if c else 0;last=c['last']if c else N-1;tool=kind in ('tool','kneel')
 if kind=='push':
  gripX=src[i][0];barY=192*(1-.55*(1-.06));L=[gripX-2.2,barY-5.5];R=[gripX+6.6,barY-3.0];weight=1
  depths=[(Ci@endpoint(k,False)).z for k in ('L','R')];mid=sum(depths)/2
  # Near/far handles separated on the physical diagonal crossbar; reach remains natural.
  near=mid+.095;far=mid-.095
  ld,rd=(near,far) if depths[0]>depths[1] else (far,near)

 else:
  L=src[i];R=resample(c['brace'],(i-first)/max(1,last-first));weight=ease(min(1,i/max(1,first),(N-1-i)/max(1,N-1-last)))
 if weight>0:
  solve('L',L,shift,tool,weight,forward=kind=='push',gripDepth=ld if kind=='push' else None);solve('R',R,shift,weight=weight,forward=kind=='push',gripDepth=rd if kind=='push' else None)
 if first<=i<=last:
  a=project(endpoint('L',tool),shift);b=project(endpoint('R'),shift);err=max(math.hypot(a[0]-L[0],a[1]-L[1]),math.hypot(b[0]-R[0],b[1]-R[1]));print('GRIP_TARGET_RESIDUAL',role,kind,i,err,flush=True);pass # exact final fitted contact checked at render
 return capture(y),y
def idle_pose(i=0): 
 # A soft original neutral idle loop, canonical first and last frame.
 q=nativeDesired('idle_neutral_01',.10*i/15)
 u=.12*math.sin(math.pi*i/15)**2
 return blend(idle,q,u)
def walk_pose(i):return nativeDesired('walk_neutral',i/48)
def release_pose(index):
 b,i=divmod(index,12);q,y=action_state('push',b*6);return blend(q,idle,ease(i/11)),y
def cart_bridge_pose(index):
 ph,i=divmod(index,3);q,y=action_state('push',ph);b=round(ph/6)%8;target,_=release_pose(b*12+3);return blend(q,target,i/3),y
def naturalArms(q,weight):
 torso='Bip01 Spine1';delta=q[torso]@idle[torso].inverted()
 return {k:q[k].slerp(delta@idle[k],weight) if any(w in k for w in ('UpperArm','Forearm','Clavicle',' Hand',' Finger')) else q[k] for k in q}
def down_pose(i):
 N=types79['lower']['count'];t=i/(N-1);q=desired('crouch_in',t);q=naturalArms(q,.92*ease(min(1,t/.12,(1-t)/.26)))
 if t<.16:q=blend(idle,q,ease(t/.16))
 if t>.8:
  kneel,_=action_state('kneel',0);q=blend(q,kneel,ease((t-.8)/.2))
 return q,yaw(3)
def rise_pose(i):
 N=types79['rise']['count'];t=i/(N-1);q=desired('crouch_out',t);q=naturalArms(q,.92*ease(min(1,t/.25,(1-t)/.12)))
 if t<.2:
  kneel,_=action_state('kneel',99);q=blend(kneel,q,ease(t/.2))
 if t>.84:q=blend(q,idle,ease((t-.84)/.16))
 return q,yaw(3)
def turn_pose(name,i):
 _,direction,d=name.split('-');d=int(d);q=nativeDesired('turn_right_180',i/23)
 # Remove captured world yaw; preserve the real pelvis/legs pivot motion, then apply historical per-frame yaw.
 delta=q['Bip01 Pelvis']@idle['Bip01 Pelvis'].inverted();inv=Quaternion((0,0,1),-delta.to_euler('XYZ').z)
 q={k:inv@v for k,v in q.items()};q=blend(idle,q,math.sin(math.pi*i/23)**2*.78)
 amount=types79[name]['yaw'][i];y=yaw(d)+(1 if direction=='minus'else -1)*math.radians(amount)
 return q,y
def bridge_pose(name,i):
 _,_,sign,d,toward,kind=name.split('-');d=int(d);toward=int(toward);turn='turn-'+sign+'-'+str(d);m=types80[name];q,y=turn_pose(turn,m['first']);target=walk_pose(m['targetFrame']) if kind=='walk'else idle_pose(0);goal=yaw(toward)
 delta=(goal-y+math.pi)%(2*math.pi)-math.pi;u=ease(i/3)
 return blend(q,target,u),y+delta*u
def frame(kind,i):
 if kind in ('work','tool','kneel'):return action_state(kind,i)
 if kind=='push-3':return action_state('push',i)
 if kind=='cart-release':return release_pose(i)
 if kind=='cart-bridge':return cart_bridge_pose(i)
 if kind=='lower':return down_pose(i)
 if kind=='rise':return rise_pose(i)
 if kind.startswith('bridge-'):return bridge_pose(kind,i)
 if kind.startswith('turn-'):return turn_pose(kind,i)
 d=int(kind.rsplit('-',1)[1]);y=yaw(d)
 if kind.startswith('idle-'):return idle_pose(i),y
 if kind.startswith('walk-'):return walk_pose(i),y
 if kind.startswith('stop-'):
  bin,j=divmod(i,4);return blend(walk_pose((bin*3)%48),idle,ease(j/3)),y
 raise ValueError(kind)
# Full-quality visual sampling with same exact anatomy and original textures.
scene.render.engine='CYCLES';scene.cycles.samples=20;scene.cycles.use_denoising=False;scene.cycles.max_bounces=6;scene.cycles.transparent_max_bounces=48
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.film_transparent=True;scene.view_settings.view_transform='AgX'
world=bpy.data.worlds.new('Fulmine workshop ambient');scene.world=world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.38,.35,.30,1);world.node_tree.nodes['Background'].inputs[1].default_value=.47
def area(name,loc,energy,color,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=energy;o.data.color=color;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,.9))-o.location).to_track_quat('-Z','Y').to_euler()
area('Copper reflection',(-3,1.5,4.7),380,(1,.89,.73),3.7);area('Machinery',(3,-1,3.8),290,(1,.94,.82),2.6);area('Cool window',(1.5,-4,4),220,(.83,.93,1),3)
metal=bpy.data.materials.new('Acciaio utensile');metal.use_nodes=True;p=metal.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(.29,.31,.32,1);p.inputs['Metallic'].default_value=.82;p.inputs['Roughness'].default_value=.34
toolroot=bpy.data.objects.new('Service wrench',None);bpy.context.collection.objects.link(toolroot)
bpy.ops.mesh.primitive_cube_add(location=(0,.07,0));o=bpy.context.object;o.scale=(.011,.078,.007);o.data.materials.append(metal);o.parent=toolroot
bpy.ops.mesh.primitive_torus_add(major_radius=.018,minor_radius=.004,major_segments=24,minor_segments=8,location=(0,.151,0));o=bpy.context.object;o.data.materials.append(metal);o.parent=toolroot
def wrench(on):
 for o in toolroot.children:o.hide_render=not on
 if on:
  b=target.pose.bones['Bip01 L Hand'];toolroot.location=target.matrix_world@b.tail;toolroot.rotation_mode='QUATERNION';toolroot.rotation_quaternion=wrot(b)
mat=bpy.data.materials.new('Actual handle occlusion proxy');mat.use_nodes=True;nt=mat.node_tree;nt.nodes.clear();hn=nt.nodes.new('ShaderNodeHoldout');outnode=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(hn.outputs['Holdout'],outnode.inputs['Surface'])
bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.022,depth=.43);bar=bpy.context.object;bar.data.materials.append(mat);bar.name='Real cart handle crossbar occlusion';bar.hide_render=True
def barOcclusion(kind,i,sh):
 bar.hide_render=kind!='push-3'
 if kind!='push-3':return
 gx=old['tips']['cart'][i][0]+3.1;gy=192*(1-.55*(1-.06));ld=(Ci@endpoint('L',False)).z;rd=(Ci@endpoint('R',False)).z;mid=(ld+rd)/2
 bar.location=C@Vector((xmin+gx/160*(xmax-xmin),ymin+(1-(gy-sh)/192)*(ymax-ymin),mid))
 axis=(C.to_3x3()@Vector((.45,-.13,.88))).normalized();bar.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
 bpy.context.view_layer.update()
# Fit original raster's observed anatomical landmarks to same native skeleton.
# Joint lengths are held fixed; 3D depth uses original/native pose as prior.
import numpy as np
obs=json.loads((D/'old-pose-landmarks.json').read_text())
def pxy(q):return np.array([q['x'],q['y']])
def fromxy(x,y,z,shift):
 return C@Vector((xmin+x/160*(xmax-xmin),ymin+(1-(y-shift)/192)*(ymax-ymin),z))
def constrained_dir(A,xy,natural,ln,shift):
 a=Ci@A;tar=Ci@fromxy(xy[0],xy[1],a.z,shift);dx=tar.x-a.x;dy=tar.y-a.y
 m=math.hypot(dx,dy)
 if m>=ln*.998:dx*=ln*.998/m;dy*=ln*.998/m
 dz=math.sqrt(max(0,ln*ln-dx*dx-dy*dy));native=Ci.to_3x3()@natural
 return C.to_3x3()@Vector((dx,dy,dz if native.z>=0 else -dz))
def fit_limb(side,leg,pts,shift,weight=1):
 pref='Bip01 '+side+' ';names=('Thigh','Calf','Foot')if leg else('UpperArm','Forearm','Hand')
 b1,b2,b3=[target.pose.bones[pref+n] for n in names]
 idx=(23,25,27,31)if side=='L'and leg else(24,26,28,32)if leg else(11,13,15,19)if side=='L'else(12,14,16,20)
 A,B,E=whead(b1),whead(b2),whead(b3);oldq=wrot(b3);l1=(B-A).length;l2=(E-B).length
 a=Ci@A;e=Ci@E;targetA=pxy(pts[idx[2]])
 ep=np.array(project(E,shift));targetA=ep+(targetA-ep)*weight
 c=Ci@fromxy(float(targetA[0]),float(targetA[1]),e.z,shift);rx,ry=c.x-a.x,c.y-a.y;maxReach=l1+l2-.003;zmax=math.sqrt(max(0,maxReach*maxReach-rx*rx-ry*ry))
 if math.hypot(rx,ry)>maxReach: m=math.hypot(rx,ry);rx*=maxReach/m;ry*=maxReach/m
 depth=min(max(c.z-a.z,-zmax),zmax);T=C@Vector((a.x+rx,a.y+ry,a.z+depth))
 delta=T-A;length=max(abs(l1-l2)+.002,min(delta.length,maxReach))
 axis=delta.normalized();T=A+axis*length
 aa=(l1*l1-l2*l2+length*length)/(2*length);rr=math.sqrt(max(0,l1*l1-aa*aa))
 base=A+axis*aa;v=B-A-axis*(B-A).dot(axis)
 if v.length<1e-4:v=axis.cross(C.to_3x3()@Vector((0,0,1)))
 if v.length<1e-4:return
 v.normalize();u=axis.cross(v).normalized();oldp=pxy(pts[idx[1]])
 best=None
 for i in range(120):
  th=(i-60)*math.pi/60;K=base+rr*(v*math.cos(th)+u*math.sin(th));k=np.array(project(K,shift));score=float(np.linalg.norm(k-oldp)**2)+.08*(1-math.cos(th))
  if best is None or score<best[0]:best=(score,K)
 K=best[1];align(b1,B-A,K-A);B1=whead(b2);E1=whead(b3);align(b2,E1-B1,T-B1);setworld(b3,oldq)
 if leg and pts[idx[3]]['v']>.22:
  # Align the actual shoe toward the detected toe relative to the heel,
  # preserving length; do not extend or shorten a leg.
  heel=whead(b3);direction=target.matrix_world@b3.tail-heel
  if direction.length>.01:
   desired=constrained_dir(heel,pxy(pts[idx[3]]),direction,direction.length,shift)
   # toe detector is farther than FBX foot bone, use angular direction only
   align(b3,direction,direction.lerp(desired,.25))
def pair_centers(pts):
 return ((pxy(pts[23])+pxy(pts[24]))/2,(pxy(pts[11])+pxy(pts[12]))/2)
def torso(pts,shift):
 hip,want=pair_centers(pts)
 L=target.pose.bones['Bip01 L Thigh'];R=target.pose.bones['Bip01 R Thigh'];U=target.pose.bones['Bip01 L UpperArm'];V=target.pose.bones['Bip01 R UpperArm']
 A=(whead(L)+whead(R))/2;B=(whead(U)+whead(V))/2
 actual=np.array(project(A,shift));dx=float(hip[0]-actual[0]);dy=float(hip[1]-actual[1])
 rig.location+=C.to_3x3()@Vector((dx/160*(xmax-xmin),-dy/192*(ymax-ymin),0));bpy.context.view_layer.update()
 A=(whead(L)+whead(R))/2;B=(whead(U)+whead(V))/2
 direction=constrained_dir(A,want,B-A,(B-A).length,shift)
 delta=(B-A).normalized().rotation_difference(direction.normalized())
 for name,w in [('Bip01 Spine',.65),('Bip01 Spine1',.50)]:
  b=target.pose.bones.get(name)
  if b:setworld(b,Quaternion().slerp(delta,w)@wrot(b))
def metrics(pts,shift):
 rows=[]
 for side,ids in [('L',[11,13,15,23,25,27]),('R',[12,14,16,24,26,28])]:
  for n,j in zip(['UpperArm','Forearm','Hand','Thigh','Calf','Foot'],ids):
   a=np.array(project(whead(target.pose.bones['Bip01 '+side+' '+n]),shift));b=pxy(pts[j]);rows.append((side,n,round(float(np.linalg.norm(a-b)),2)))
 return rows
# The accepted old hands and tool contact remain higher priority than
# noisy occluded detections. Old motion ledger determines final exact tips.
def fit(kind,i,pts):
 q,y=frame(kind,i);transfer(q,y);shift=ground_shift();before=metrics(pts,shift);torso(pts,shift)
 for side in ('L','R'):fit_limb(side,True,pts,shift,.88)
 # use updated ground baseline, then match visible shoulder/elbow/wrist to
 # detected native old pose on lowering/rising and retain exact work contacts.
 shift=ground_shift()
 for side in ('L','R'):
  if kind in ('lower','rise'):fit_limb(side,False,pts,shift,.90)
  elif kind=='push-3':fit_limb(side,False,pts,shift,.36)
 if kind=='push-3':
  src=old['tips']['cart'][i];barY=192*(1-.55*(1-.06));L=[src[0]-2.2,barY-5.5];R=[src[0]+6.6,barY-3.0]
  depths=[(Ci@endpoint(k,False)).z for k in ('L','R')];mid=sum(depths)/2;near=mid+.095;far=mid-.095;ld,rd=(near,far) if depths[0]>depths[1] else (far,near)
  solve('L',L,shift,False,1,forward=True,gripDepth=ld);solve('R',R,shift,weight=1,forward=True,gripDepth=rd)
 elif kind in ('work','tool','kneel'):
  src=old['tips'][kind][i];c=old['contacts'][kind];R=resample(c['brace'],(i-c['first'])/max(1,c['last']-c['first']));solve('L',src,shift,kind in ('kneel','tool'),1);solve('R',R,shift,weight=1)
 return y,before,metrics(pts,shift)

# 8 original camera views of every walk phase form an orthographic
# multi-view mocap reconstruction. Native bones are rotated to these
# observed directions, with the original authored anatomy/length.
multiview={}
for group in ('walk','idle','turn-plus','turn-minus'):
 source=json.loads((D/'multiview-landmarks'/f'{role}-{group}-reconstructed.json').read_text())
 multiview[group]={int(i):{int(k):Vector(v) for k,v in q.items()} for i,q in source['frames'].items()}
def multi(i,d,group):
 poses=multiview[group]
 if i in poses:base=poses[i]
 else:
  low=max(k for k in poses if k<i);high=min(k for k in poses if k>i)
  base={k:poses[low][k].lerp(poses[high][k],(i-low)/(high-low)) for k in poses[low]}
 q,y=frame(group+'-'+str(d),i);transfer(q,y)
 rot=Quaternion((0,0,1),yaw(d))
 def v(a,b):return rot@(base[b]-base[a])
 def align_weighted(b,old,new,w=1):
  if old.length<1e-8 or new.length<1e-8:return
  q=old.normalized().rotation_difference(new.normalized());setworld(b,Quaternion().slerp(q,w)@wrot(b))
 T=target.pose.bones
 def B(n):return T['Bip01 '+n]
 def hips():return (whead(B('L Thigh'))+whead(B('R Thigh')))/2
 def shoulders():return (whead(B('L UpperArm'))+whead(B('R UpperArm')))/2
 align_weighted(B('Pelvis'),whead(B('R Thigh'))-whead(B('L Thigh')),v(23,24),.83)
 desired=rot@((base[11]+base[12]-base[23]-base[24])/2)
 align_weighted(B('Spine'),shoulders()-hips(),desired,.84)
 align_weighted(B('Spine1'),whead(B('R UpperArm'))-whead(B('L UpperArm')),v(11,12),.65)
 for side,j in [('L',[23,25,27,31,11,13,15,19]),('R',[24,26,28,32,12,14,16,20])]:
  A,C,E=B(side+' Thigh'),B(side+' Calf'),B(side+' Foot')
  align_weighted(A,whead(C)-whead(A),v(j[0],j[1]),.93)
  align_weighted(C,whead(E)-whead(C),v(j[1],j[2]),.93)
  align_weighted(E,target.matrix_world@E.tail-whead(E),v(j[2],j[3]),.38)
  A,C,E=B(side+' UpperArm'),B(side+' Forearm'),B(side+' Hand')
  align_weighted(A,whead(C)-whead(A),v(j[4],j[5]),.88)
  align_weighted(C,whead(E)-whead(C),v(j[5],j[6]),.88)
  align_weighted(E,target.matrix_world@E.tail-whead(E),v(j[6],j[7]),.38)
 return y
# Full native role reconstruction, exact reconstructed poses keyed by the
# original clip/frame registry. Runtime routes and durations never change.
from functools import lru_cache
def snapshot(y):
 q=capture(y);old=rig.location.copy();transfer(q,y);offset=old-rig.location;rig.location=old;bpy.context.view_layer.update()
 return (q,y,offset)
def apply(st):
 q,y,offset=st;transfer(q,y);rig.location+=offset;bpy.context.view_layer.update()
def blendst(a,b,t):
 t=max(0,min(1,t));q1,y1,r1=a;q2,y2,r2=b;delta=(y2-y1+math.pi)%(2*math.pi)-math.pi
 return (blend(q1,q2,t),y1+delta*t,r1.lerp(r2,t))
observations={}
for action in (['push-3','work','tool','cart-release']if female else['lower','kneel','rise','work','tool']):
 name=D/'multiview-landmarks'/f'{role}-{action}.json'
 observations[action]={int(k):v for k,v in json.loads(name.read_text()).items()}
def obs_at(kind,i):
 q=observations[kind];keys=sorted(q)
 def at(k):
  if k in q:return q[k]
  a=max((n for n in keys if n<k),default=keys[0]);b=min((n for n in keys if n>k),default=keys[-1]);u=0 if a==b else (k-a)/(b-a)
  return [dict((t,(1-u)*x[t]+u*y[t]) for t in x)for x,y in zip(q[a],q[b])]
 a,b,c=at(max(keys[0],i-2)),at(i),at(min(keys[-1],i+2))
 # Stabilize detector jitter with symmetric lowpass, preserve frame timing.
 return [dict((k,(x[k]+6*y[k]+z[k])/8)for k in y)for x,y,z in zip(a,b,c)]
@lru_cache(maxsize=256)
def fitted(kind,i):
 pts=obs_at(kind,i)
 if kind=='cart-release':
  # Original cart release: native inverse fit for body/arms, then enforce
  # exact bridge endpoints below. No pose mirroring.
  q,y=frame(kind,i);transfer(q,y);sh=ground_shift();torso(pts,sh)
  for side in ('L','R'):fit_limb(side,True,pts,sh,.65);fit_limb(side,False,pts,sh,.65)
 else:
  y,_,_=fit(kind,i,pts)
 return snapshot(y)
@lru_cache(maxsize=512)
def native(kind,i):
 if kind.startswith('walk-') or kind.startswith('idle-') or kind.startswith('turn-'):
  group,d=kind.rsplit('-',1);y=multi(i,int(d),group);return snapshot(y)
 if kind in ('work','tool'):
  st=fitted(kind,i);n=types79[kind]['count'];idle=native('idle-3',0);f=ease(min(1,i/8,(n-1-i)/8));return blendst(idle,st,f)
 if kind=='kneel':return fitted(kind,i)
 if kind=='lower':
  st=fitted(kind,i);n=types79[kind]['count']
  if i<9:st=blendst(native('idle-3',0),st,ease(i/8))
  if i>=n-9:st=blendst(st,native('kneel',0),ease((i-(n-9))/8))
  return st
 if kind=='rise':
  st=fitted(kind,i);n=types79[kind]['count']
  if i<9:st=blendst(native('kneel',types79['kneel']['count']-1),st,ease(i/8))
  if i>=n-9:st=blendst(st,native('idle-3',0),ease((i-(n-9))/8))
  return st
 if kind=='push-3':return fitted(kind,i)
 if kind=='cart-release':
  b,j=divmod(i,12);st=fitted(kind,i);start=native('push-3',b*6);end=native('idle-2',0)
  if j<3:st=blendst(start,st,ease(j/2))
  if j>=9:st=blendst(st,end,ease((j-9)/2))
  return st
 if kind=='cart-bridge':
  ph,j=divmod(i,3);b=round(ph/6)%8;return blendst(native('push-3',ph),native('cart-release',b*12+3),j/3)
 if kind.startswith('stop-'):
  d=int(kind.rsplit('-',1)[1]);b,j=divmod(i,4);return blendst(native('walk-'+str(d),(b*3)%48),native('idle-'+str(d),0),ease(j/3))
 if kind.startswith('bridge-'):
  _,_,sign,d,toward,subkind=kind.split('-');m=types80[kind]
  a=native('turn-'+sign+'-'+d,m['first']);b=native(subkind+'-'+toward,m['targetFrame'] if subkind=='walk'else 0)
  return blendst(a,b,ease(i/3))
 raise ValueError(kind)
def contacts_for(kind,i):
 if kind=='push-3':
  src=old['tips']['cart'][i];barY=192*(1-.55*(1-.06));L=[src[0]-2.2,barY-5.5];R=[src[0]+6.6,barY-3.0]
  return L,R,False,True
 if kind in ('work','tool','kneel'):
  c=old['contacts'][kind]
  if c['first']<=i<=c['last']:
   L=old['tips'][kind][i];R=resample(c['brace'],(i-c['first'])/max(1,c['last']-c['first']));return L,R,kind in ('tool','kneel'),False
 return None
def enforce_contact(kind,i):
 c=contacts_for(kind,i)
 if not c:return None
 L,R,tool,grip=c;sh=ground_shift()
 if grip:
  depths=[(Ci@endpoint(k,False)).z for k in ('L','R')];mid=sum(depths)/2;near=mid+.095;far=mid-.095;ld,rd=(near,far) if depths[0]>depths[1] else (far,near)
 else:ld=rd=None
 solve('L',L,sh,tool,1,forward=grip or kind=='work',gripDepth=ld);solve('R',R,sh,weight=1,forward=grip,gripDepth=rd)
 a=project(endpoint('L',tool),sh);b=project(endpoint('R'),sh);err=max(math.hypot(a[0]-L[0],a[1]-L[1]),math.hypot(b[0]-R[0],b[1]-R[1]))
 return dict(left=list(a),right=list(b),targetLeft=L,targetRight=R,error=err)
def render_frame(kind,i):
 apply(native(kind,i));c=enforce_contact(kind,i)
 # If inverse fitting of an uncertain occluded limb prevents exact
 # physical grasp, fall back toward the source pose ONLY for that frame,
 # and re-align the exact target. Log rather than conceal any failures.
 if c and c['error']>1.0:
  q,y=frame(kind,i);transfer(q,y);baseline=snapshot(y);best=c;chosen=native(kind,i)
  for w in [.25,.5,.75,1.0]:
   st=blendst(native(kind,i),baseline,w);apply(st);r=enforce_contact(kind,i)
   if r['error']<best['error']:best=r;chosen=st
   if r['error']<=1.0:break
  apply(chosen);c=enforce_contact(kind,i);c['fitFallback']=True
 on=kind in ('tool','kneel') and old['contacts'][kind]['first']<=i<=old['contacts'][kind]['last'];wrench(on);bpy.context.view_layer.update()
 sh=ground_shift();barOcclusion(kind,i,sh)
 return c
out=D/('fulmine-full-'+role+'-'+render_group);out.mkdir(exist_ok=True)
clips={**types79,**types80};groups=[[] for _ in range(10)];loads=[0]*10
# Whole clip assignment: keep continuity and source cache while parallelizing.
for key,m in sorted(clips.items(),key=lambda kv:-kv[1]['count']):
 j=min(range(10),key=lambda j:loads[j]);groups[j].append(key);loads[j]+=m['count']
if render_group=='portrait':
 # Dialogue portrait uses the exact same native rig/wardrobe, with a separate
 # head-and-torso framing. It does not alter any of the gameplay clip cels.
 transfer(idle,-math.pi/14 if female else math.pi/14)
 head=target.matrix_world@target.pose.bones['Bip01 Head'].head
 scene.render.resolution_x=512;scene.render.resolution_y=640;scene.cycles.samples=48
 c=Vector((0,0,head.z-.29));cam.data.ortho_scale=1.12
 cam.location=(0,-6,c.z+.13);cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler()
 area('Portrait fill',(0,-4,2.4),165,(1,.98,.92),2.4)
 wrench(False);bar.hide_render=True
 scene.render.filepath=str(out/'portrait-dialogue.png');bpy.ops.render.render(write_still=True);sys.exit(0)
if render_group=='sample':
 chosen=[('walk-2',12),('turn-plus-2',9),('idle-3',0),('push-3',12),('cart-release',11),('cart-bridge',36)]if female else [('walk-2',12),('turn-plus-2',9),('idle-3',0),('lower',25),('kneel',25),('rise',25),('work',72),('tool',98)]
elif render_group=='contactcheck':
 chosen=[(k,i)for k in (['push-3','work','tool']if female else['work','tool','kneel']) for i in range(clips[k]['count']) if contacts_for(k,i)]
else:
 j=int(render_group);chosen=[(k,i)for k in groups[j]for i in range(clips[k]['count'])]
measure=[];start=time.monotonic()
for n,(kind,i)in enumerate(chosen):
 c=render_frame(kind,i)
 if c:measure.append(dict(clip=kind,frame=i,**c))
 if render_group!='contactcheck':
  p=out/f'{kind}-{i:03}.png'
  if not p.exists():scene.render.filepath=str(p);bpy.ops.render.render(write_still=True)
 if n%25==0:print('FULMINE_RECONSTRUCTED',role,render_group,n,len(chosen),round(time.monotonic()-start,1),flush=True)
(out/'contact-report.json').write_text(json.dumps(measure,separators=(',',':')))
(out/'inventory.json').write_text(json.dumps({'role':role,'group':render_group,'clips':{k:clips[k] for k in set(k for k,i in chosen)},'frames':len(chosen)},separators=(',',':')))
print('FULMINE_RECONSTRUCTED_DONE',role,render_group,len(chosen),'maxContact',max((x['error']for x in measure),default=0),flush=True)
