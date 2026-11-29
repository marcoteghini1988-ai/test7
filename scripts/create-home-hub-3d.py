"""Create original, editable glTF models for the explorable home hub.

Run from repository root: blender -b --python scripts/create-home-hub-3d.py
The environment and pilot are mesh assets, not billboards or a 2D panorama.
"""

import math
import os
from pathlib import Path

import bpy
from mathutils import Matrix, Vector


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets" / "home-hub"
OUT.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

R = 7.0
FLOOR = -5.48
ENV = []
PILOT = []
current_group = ENV
surface_batches = {}


def color_mat(name, rgba, metal=0.0, rough=0.45, emission=0.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgba, 1)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*rgba, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    if emission:
        p.inputs["Emission Color"].default_value = (*rgba, 1)
        p.inputs["Emission Strength"].default_value = emission
    return m


metal = color_mat("Titanium graphite · textured metal", (.095, .14, .17), .82, .37)
panels = [
    color_mat("Wall panel · blue steel", (.17, .22, .25), .78, .48),
    color_mat("Wall panel · pale alloy", (.21, .25, .27), .81, .40),
    color_mat("Wall panel · dark alloy", (.12, .17, .20), .84, .45),
]
frame = color_mat("Bay arch · machined steel", (.36, .41, .42), .89, .30)
floor_mat = color_mat("Deck · brushed steel", (.19, .22, .24), .82, .43)
floor_dark = color_mat("Deck · dark tread", (.075, .095, .12), .77, .58)
brass = color_mat("Warm hardware", (.58, .35, .16), .72, .31)
deep = color_mat("Recess shadow", (.018, .033, .055), .45, .68)
white = color_mat("Pilot ceramic armor", (.33, .39, .41), .65, .37)
pilot_dark = color_mat("Pilot flexible graphite", (.052, .068, .082), .42, .55)
visor = color_mat("Pilot visor", (.014, .064, .091), .72, .16)
cyan = color_mat("Adventure blue · emissive", (.10, .56, .86), .12, .29, 2.8)
amber = color_mat("Hangar amber · emissive", (.98, .50, .13), .10, .30, 2.1)
violet = color_mat("Shop violet · emissive", (.58, .29, .83), .12, .33, 2.0)
red = color_mat("Duello red · emissive", (.84, .19, .16), .10, .33, 1.8)
green = color_mat("Mission green · emissive", (.22, .81, .57), .10, .31, 2.0)
gold = color_mat("Scommesse gold · emissive", (.91, .73, .18), .10, .31, 2.0)
light = color_mat("Soft overhead lighting", (1, .76, .49), .08, .28, 2.7)
lamp = color_mat("Floor path light", (.18, .69, .88), .08, .29, 2.6)
planet = color_mat("Deep blue holographic globe", (.025, .19, .34), .35, .30, .8)


def track(obj, name, mat=None):
    obj.name = name
    if mat:
        obj.data.materials.append(mat)
    current_group.append(obj)
    return obj


def cube(name, loc, scale, mat, bevel=0.0, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = track(bpy.context.object, name, mat)
    o.dimensions = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = o.modifiers.new("soft machined edges", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        o.modifiers.new("weighted normals", "WEIGHTED_NORMAL")
    if parent:
        o.parent = parent
        o.matrix_parent_inverse = parent.matrix_world.inverted()
    return o


def sphere(name, loc, radius, mat, segments=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=max(8, segments // 2), radius=radius, location=loc)
    return track(bpy.context.object, name, mat)


def torus(name, loc, major, minor, mat, normal=(0, 0, 1)):
    bpy.ops.mesh.primitive_torus_add(major_segments=48, minor_segments=7, location=loc,
                                     major_radius=major, minor_radius=minor)
    o = track(bpy.context.object, name, mat)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector(normal))
    return o


def strip(name, start, end, thickness, material):
    center = (Vector(start) + Vector(end)) / 2
    delta = Vector(end) - Vector(start)
    o = cube(name, center, (thickness, thickness, delta.length), material)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(delta)
    return o


def exhibit_label(name, location, radial, upward, accent):
    """Raised lettering on the actual recessed wall, facing the corridor."""
    data = bpy.data.curves.new(name + " sign", "FONT")
    data.body = name.upper()
    data.align_x = "CENTER"
    data.align_y = "CENTER"
    data.size = .39
    data.extrude = .009
    data.bevel_depth = .006
    data.bevel_resolution = 1
    obj = bpy.data.objects.new(name + " · wall sign", data)
    bpy.context.collection.objects.link(obj)
    # Cant the sign towards a player approaching from the entrance.
    normal = (-radial + Vector((0, 0, 1.4))).normalized()
    horizontal = upward.cross(normal).normalized()
    vertical = normal.cross(horizontal).normalized()
    obj.rotation_euler = Matrix((horizontal, vertical, normal)).transposed().to_euler()
    obj.location = location
    obj.data.materials.append(accent)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target="MESH")
    ENV.append(obj)


def mesh(name, verts, faces, material):
    # Thousands of wall facets become a small number of actual mesh objects.
    batch = surface_batches.setdefault(material, {"verts": [], "faces": []})
    start = len(batch["verts"])
    batch["verts"].extend(verts)
    batch["faces"].extend(tuple(start + i for i in face) for face in faces)


def flush_surface_batches():
    global current_group
    previous_group = current_group
    current_group = ENV
    for material, batch in surface_batches.items():
        data = bpy.data.meshes.new(material.name + " · shell mesh")
        data.from_pydata(batch["verts"], [], batch["faces"])
        data.update()
        obj = bpy.data.objects.new(data.name, data)
        bpy.context.collection.objects.link(obj)
        track(obj, data.name, material)
    current_group = previous_group


def point(theta, z, radius=R):
    return (math.sin(theta) * radius, math.cos(theta) * radius, z)


def quad(name, t0, t1, z0, z1, radius, material):
    return mesh(name, [point(t0, z0, radius), point(t1, z0, radius),
                       point(t1, z1, radius), point(t0, z1, radius)], [(0, 1, 2, 3)], material)


stations = [
    ("Campagna", -2.0, -15, cyan),
    ("Hangar", 2.0, -31, amber),
    ("Shop", -2.0, -47, violet),
    ("Duello 1v1", 2.0, -63, red),
    ("Missioni", -2.0, -79, green),
    ("Scommesse", 2.0, -95, gold),
]

# A hollow 64-sided circular shell. Wall facets at the station positions are
# omitted to form actual openings, with recessed back and side geometry.
segments = 64
step_z = 2.0
for n in range(segments):
    t0 = n * math.tau / segments - math.pi
    t1 = t0 + math.tau / segments
    tm = (t0 + t1) / 2
    for j in range(58):
        z0 = 9 - j * step_z
        z1 = z0 - step_z
        if any(abs(tm - theta) < .44 and abs((z0 + z1) / 2 - z) < 4.0
               for _, theta, z, _ in stations):
            continue
        quad("Inner cylindrical wall", t0, t1, z1, z0, R,
             panels[(n // 4 + j // 2) % len(panels)])

for z in range(8, -107, -8):
    torus("Structural circular rib", (0, 0, z), R - .12, .115, frame)
    torus("Rib warm inset", (0, 0, z - .21), R - .20, .026, amber)
    for theta in (-2.9, -.35, .35, 2.9):
        a, b = point(theta, z - .7, R - .27), point(theta, z + .7, R - .27)
        strip("Rib mounted light", a, b, .11, light if abs(theta) < 1 else lamp)

# Repeated dock plates and rail lighting make movement visible.
for j in range(57):
    z = 7.0 - j * 2.0
    cube("Deck panel", (0, FLOOR - .12, z), (8.4, .22, 1.90), floor_mat, .06)
    cube("Deck center tread", (0, FLOOR + .002, z), (2.50, .025, 1.56),
         floor_dark, .03)
    for x in (-4.05, 4.05):
        cube("Deck edge rail", (x, FLOOR + .13, z), (.13, .17, 1.7), metal, .025)
        if j % 2 == 0:
            cube("Recessed path marker", (x, FLOOR + .235, z),
                 (.11, .023, .65), lamp, .015)
    for x in (-3.35, 3.35):
        cube("Floor inset slits", (x, FLOOR + .012, z), (.43, .016, 1.23),
             floor_dark, .02)

# Each bay has a genuine cutout, side walls and deeper back wall. The displays
# are three-dimensional exhibits rather than baked flat pictures.
for name, theta, z, accent in stations:
    lo, hi = theta - .44, theta + .44
    z0, z1 = z - 4.0, z + 4.0
    depth = 2.55
    for n in range(12):
        a = lo + n * (hi - lo) / 12
        b = lo + (n + 1) * (hi - lo) / 12
        quad(name + " · recessed rear wall", a, b, z0, z1, R + depth, deep)
        for edge_z in (z0, z1):
            mesh(name + " · top/bottom recessed return",
                 [point(a, edge_z), point(b, edge_z),
                  point(b, edge_z, R + depth), point(a, edge_z, R + depth)],
                 [(0, 1, 2, 3)], metal)
    for a in (lo, hi):
        mesh(name + " · side of alcove",
             [point(a, z0), point(a, z1),
              point(a, z1, R + depth), point(a, z0, R + depth)],
             [(0, 1, 2, 3)], metal)
        strip(name + " · vertical entry frame", point(a, z0, R - .12),
              point(a, z1, R - .12), .23, frame)
        strip(name + " · vertical running light", point(a, z0 + .35, R - .27),
              point(a, z1 - .35, R - .27), .055, accent)
    for end_z in (z0, z1):
        for n in range(10):
            a = lo + n * (hi - lo) / 10
            b = lo + (n + 1) * (hi - lo) / 10
            strip(name + " · curved metal arch", point(a, end_z, R - .11),
                  point(b, end_z, R - .11), .26, frame)
            strip(name + " · curved light arch", point(a, end_z + .17, R - .30),
                  point(b, end_z + .17, R - .30), .042, accent)

    radial = Vector((math.sin(theta), math.cos(theta), 0))
    tangent = Vector((math.cos(theta), -math.sin(theta), 0))
    upward = tangent * (-1 if theta > 0 else 1)
    middle = radial * (R + 1.45) + Vector((0, 0, z))

    def where(horizontal=0, vertical=0, outward=0):
        return middle + Vector((0, 0, horizontal)) + upward * vertical + radial * outward

    exhibit_label(name, where(0, 2.06, -.85), radial, upward, accent)
    strip(name + " · sign underline", where(-2.0, 1.69, .54),
          where(2.0, 1.69, .54), .055, accent)

    # Staged podium occupies volume inside the inset and casts real shadows.
    pedestal = cube(name + " · integral display plinth", where(0, -1.65, -.30),
                    (1.4, .34, 5.6), metal, .09)
    pedestal.rotation_euler[2] = -theta
    for hz in (-2.7, 2.7):
        strip(name + " · inner exhibit rail", where(hz, -1.43, -.36),
              where(hz, 1.6, -.36), .075, accent)

    if name == "Campagna":
        sphere("Campagna · holographic planet", where(.1, .0, -.45), 1.04, planet, 32)
        torus("Campagna · orbit one", where(.1, .0, -.43), 1.40, .028, amber,
              normal=-radial)
        torus("Campagna · orbit two", where(.1, .0, -.44), 1.66, .027, cyan,
              normal=-radial)
        for a in range(7):
            h = -2.2 + a * .72
            sphere("Campagna · stellar route node", where(h, .5 + math.sin(a * 1.3) * .65, -.6),
                   .055 + (a % 3) * .013, amber, 12)
    elif name == "Hangar":
        for hz, off in [(-1.3, -.6), (1.0, .3)]:
            cube("Hangar · docked ship hull", where(hz, off, -.35),
                 (.35, .26, 1.58), white, .07)
            cube("Hangar · ship left wing", where(hz - .21, off, -.35),
                 (1.05, .05, .37), metal, .03)
            sphere("Hangar · dock engine", where(hz + .83, off, -.30), .12, cyan)
        for hz in (-2.25, 2.20):
            strip("Hangar · hydraulic dock crane", where(hz, -1.3, -.4),
                  where(hz, 1.42, -.4), .16, brass)
    elif name == "Shop":
        for v in (-1.0, .05, 1.1):
            strip("Shop · metal display shelf", where(-2.2, v, -.1),
                  where(2.2, v, -.1), .11, brass)
            for hz in (-1.68, -.60, .50, 1.59):
                sphere("Shop · tangible equipment module", where(hz, v + .30, -.38),
                       .18 if hz < 1 else .24, violet, 12)
    elif name == "Duello 1v1":
        torus("Duello · miniature arena", where(0, -.2, -.3), 1.42, .15, red,
              normal=-radial)
        sphere("Duello · suspended combat core", where(0, -.2, -.5), .33, white)
    elif name == "Missioni":
        for hz in (-1.65, -.54, .57, 1.68):
            cube("Missioni · data module", where(hz, .0, -.36), (.20, .67, .73),
                 green, .05)
    else:
        for hz in (-1.5, -.5, .5, 1.5):
            sphere("Scommesse · floating illuminated token", where(hz, .0, -.35),
                   .29, gold, 12)

current_group = PILOT


def empty(name, location, parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    o.location = location
    current_group.append(o)
    if parent:
        o.parent = parent
        o.matrix_parent_inverse = parent.matrix_world.inverted()
    return o


root = empty("PilotRoot", (0, 0, 0))
cube("Armored torso", (0, 1.15, .01), (.72, .93, .40), pilot_dark, .13, root)
cube("Back chest plate", (0, 1.25, .28), (.59, .57, .18), white, .09, root)
cube("Heavy thruster pack", (0, 1.29, .42), (.39, .50, .20), metal, .045, root)
torus("Backpack reactor ring", (0, 1.31, .535), .14, .027, cyan, normal=(0, 0, 1))
cube("Waist armored belt", (0, .74, .025), (.68, .17, .37), brass, .045, root)
sphere("Pilot helmet shell", (0, 1.81, -.025), .28, white, 24)
cube("Helmet rear ridge", (0, 1.82, .235), (.28, .33, .095), metal, .06, root)
cube("Helmet dark front visor", (0, 1.81, -.265), (.37, .30, .06), visor, .045, root)
for side, suffix in [(-1, "Left"), (1, "Right")]:
    cube(suffix + " shoulder pad", (side * .47, 1.44, .025),
         (.31, .24, .44), white, .085, root)
    arm = empty(suffix + "ArmPivot", (side * .46, 1.40, .01), root)
    cube(suffix + " upper arm", (side * .49, 1.10, .035),
         (.23, .48, .25), pilot_dark, .06, arm)
    cube(suffix + " forearm plate", (side * .50, .81, .075),
         (.22, .38, .25), white, .05, arm)
    cube(suffix + " gloved hand", (side * .50, .55, .09),
         (.17, .20, .20), pilot_dark, .045, arm)
    leg = empty(suffix + "LegPivot", (side * .21, .73, 0), root)
    cube(suffix + " leg thigh", (side * .23, .52, .005),
         (.28, .45, .32), white, .065, leg)
    cube(suffix + " leg boot cuff", (side * .24, .21, .032),
         (.29, .30, .32), metal, .055, leg)
    cube(suffix + " boot", (side * .24, .08, -.10),
         (.31, .18, .47), pilot_dark, .06, leg)


def merge_static_environment():
    """Keep the rendered facets while reducing thousands of draw calls."""
    global ENV
    grouped = {}
    for obj in ENV:
        if obj.type == "MESH":
            material = obj.data.materials[0] if obj.data.materials else None
            grouped.setdefault(material, []).append(obj)
    merged = []
    for material, objects in grouped.items():
        bpy.ops.object.select_all(action="DESELECT")
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        bpy.ops.object.join()
        objects[0].name = "Environment · " + (material.name if material else "unpainted")
        merged.append(objects[0])
    ENV = merged


def save(name, objects):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.export_scene.gltf(filepath=str(OUT / name), export_format="GLB",
                              use_selection=True, export_apply=True,
                              export_materials="EXPORT")
    print("saved", OUT / name, (OUT / name).stat().st_size)


flush_surface_batches()
merge_static_environment()


def render_review(path):
    """Render the very same meshes used in the GLB for visual review."""
    player_x = float(os.environ.get("HOME_HUB_REVIEW_X", "0"))
    player_z = float(os.environ.get("HOME_HUB_REVIEW_Z", "0"))
    pilot_pose = [(obj, obj.matrix_world.copy()) for obj in PILOT if obj.parent is None]
    for obj, original in pilot_pose:
        obj.matrix_world = Matrix.Translation((player_x, -5.38, player_z)) @ original

    def aim_at(obj, target):
        forward = (Vector(target) - obj.location).normalized()
        right = forward.cross(Vector((0, 1, 0))).normalized()
        up = right.cross(forward).normalized()
        obj.rotation_euler = Matrix((right, up, -forward)).transposed().to_euler()

    world = bpy.context.scene.world
    world.color = (.045, .085, .14)
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (.09, .16, .23, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = .7

    def area(name, location, target, color, power, size):
        data = bpy.data.lights.new(name, "AREA")
        data.energy, data.shape, data.size = power, "DISK", size
        data.color = color
        obj = bpy.data.objects.new(name, data)
        bpy.context.collection.objects.link(obj)
        obj.location = location
        aim_at(obj, target)

    area("Camera fill", (0, -.4, 5.3), (0, -3, -4), (0.72, 0.88, 1), 1900, 9)
    area("Ceiling warm", (-2, 4, -9), (0, -3, -14), (1, .74, .45), 2200, 9)
    area("Exhibit blue", (-5.5, -1, -15), (0, -3, -15), (.23, .68, 1), 1300, 6)

    cam_data = bpy.data.cameras.new("Third-person review lens")
    cam = bpy.data.objects.new("Third-person review camera", cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = (player_x * .62, -2.22, player_z + 6.1)
    closest = min(stations, key=lambda s: abs(player_z - s[2]))
    attention = min(1, max(0, (13 - abs(player_z - closest[2])) / 9)) * \
        min(1, max(0, (player_x * (1 if closest[1] > 0 else -1) - .6) / 2.4))
    aim_at(cam, (player_x * .63 + (1 if closest[1] > 0 else -1) * 8.0 * attention,
                 -3.55, player_z - 9.5))
    cam_data.lens = 27
    bpy.context.scene.camera = cam
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = int(os.environ.get("HOME_HUB_REVIEW_SAMPLES", "24"))
    scene.cycles.use_denoising = False
    scene.view_layers[0].cycles.use_denoising = False
    scene.render.resolution_x, scene.render.resolution_y = 540, 960
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = path
    scene.view_settings.view_transform = "AgX"
    bpy.ops.render.render(write_still=True)
    for obj, original in pilot_pose:
        obj.matrix_world = original


if os.environ.get("HOME_HUB_RENDER_PREVIEW"):
    render_review(os.environ["HOME_HUB_RENDER_PREVIEW"])

# Blender is Z-up while glTF/Three is Y-up. Model authoring above uses the
# intended Three-space axes (Y vertical, Z along the tunnel); this inverse
# conversion ensures the exported scene lands in precisely those axes.
inverse_gltf_basis = Matrix.Rotation(math.pi / 2, 4, "X")
for obj in ENV + PILOT:
    if obj.parent is None:
        obj.matrix_world = inverse_gltf_basis @ obj.matrix_world

save("tunnel.glb", ENV)
save("pilot.glb", PILOT)
