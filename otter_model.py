import bpy
import math
from mathutils import Vector

# Модель выдры для проекта «Две выдры».
# Запуск: Blender -> Scripting -> Open -> Run Script.

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def material(name, color, roughness=0.75):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.roughness = roughness
    return mat

brown = material("Тёплый коричневый", (0.34, 0.25, 0.22))
cream = material("Кремовый", (0.84, 0.75, 0.63))
dark = material("Глаза и нос", (0.075, 0.055, 0.05))
pink = material("Внутри ушей", (0.55, 0.34, 0.31))
shine = material("Блики", (1.0, 0.93, 0.80))

def ellipsoid(name, location, scale, mat, segments=32, rings=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj

def curve_line(name, points, radius, mat):
    curve = bpy.data.curves.new(name, type='CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = radius
    curve.bevel_resolution = 3
    spline = curve.splines.new('POLY')
    spline.points.add(len(points) - 1)
    for p, co in zip(spline.points, points):
        p.co = (*co, 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj

# Тело и животик: мордочка смотрит вперёд, в сторону -Y.
ellipsoid("Туловище", (0, 0, 1.35), (0.72, 0.95, 0.78), brown)
ellipsoid("Животик", (0, -0.72, 1.35), (0.48, 0.20, 0.60), cream)
ellipsoid("Голова", (0, -0.48, 2.18), (0.64, 0.58, 0.58), brown)
ellipsoid("Мордочка", (0, -0.98, 2.03), (0.42, 0.22, 0.25), cream)
ellipsoid("Левая щёчка", (-0.20, -1.04, 2.00), (0.22, 0.16, 0.16), cream)
ellipsoid("Правая щёчка", (0.20, -1.04, 2.00), (0.22, 0.16, 0.16), cream)

for side in (-1, 1):
    ellipsoid("Ушко", (side * 0.48, -0.57, 2.58), (0.19, 0.16, 0.22), brown)
    ellipsoid("Внутренняя часть ушка", (side * 0.48, -0.705, 2.58), (0.095, 0.035, 0.12), pink)
    ellipsoid("Глаз", (side * 0.23, -1.015, 2.25), (0.065, 0.045, 0.085), dark)
    ellipsoid("Блик в глазу", (side * 0.23 - 0.018, -1.058, 2.28), (0.018, 0.012, 0.022), shine)

ellipsoid("Нос", (0, -1.18, 2.08), (0.105, 0.07, 0.075), dark)
curve_line("Улыбка слева", [(0, -1.16, 2.03), (-0.08, -1.16, 1.96), (-0.20, -1.12, 1.98)], 0.018, dark)
curve_line("Улыбка справа", [(0, -1.16, 2.03), (0.08, -1.16, 1.96), (0.20, -1.12, 1.98)], 0.018, dark)

for side in (-1, 1):
    for dz in (-0.04, 0.04):
        curve_line("Ус", [(side * 0.25, -1.10, 2.00 + dz), (side * 0.53, -1.08, 2.02 + dz), (side * 0.72, -1.02, 2.07 + dz * 1.5)], 0.009, dark)

for side in (-1, 1):
    ellipsoid("Передняя лапка", (side * 0.38, -0.75, 1.55), (0.17, 0.22, 0.34), brown)
    ellipsoid("Ладошка", (side * 0.39, -0.91, 1.38), (0.14, 0.10, 0.15), cream)
    ellipsoid("Задняя лапка", (side * 0.43, -0.35, 0.82), (0.25, 0.32, 0.17), brown)
    for toe in range(3):
        x = side * 0.43 + (toe - 1) * 0.07
        curve_line("Пальчик лапки", [(x, -0.61, 0.82), (x, -0.68, 0.80)], 0.012, cream)

tail = ellipsoid("Хвост", (0, 0.95, 1.05), (0.34, 0.88, 0.22), brown)
tail.rotation_euler[0] = math.radians(-12)
tail.rotation_euler[2] = math.radians(-8)

# Камера и свет для быстрого просмотра и рендера.
bpy.ops.object.camera_add(location=(4.2, -7.5, 4.0))
camera = bpy.context.object
camera.name = "Камера модели"
direction = Vector((0, -0.1, 1.45)) - camera.location
camera.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 4.5
bpy.context.scene.camera = camera

bpy.ops.object.light_add(type='AREA', location=(1.5, -4.0, 5.0))
light = bpy.context.object
light.name = "Мягкий свет"
light.data.energy = 450
light.data.shape = 'DISK'
light.data.size = 5

scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE_NEXT'
scene.world.color = (0.32, 0.32, 0.32)
scene.render.resolution_x = 900
scene.render.resolution_y = 900
scene.render.resolution_percentage = 100
bpy.ops.object.select_all(action='DESELECT')
body = bpy.data.objects.get("Туловище")
body.select_set(True)
bpy.context.view_layer.objects.active = body
