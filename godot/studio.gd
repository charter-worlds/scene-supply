extends Node3D

const Ward = preload("res://godot/ward.gd")
const Supply = preload("res://godot/supply.gd")
var view := Camera3D.new()
var ward := Ward.new()
var studio := Supply.new("res://library")
var base := MeshInstance3D.new()
var turn := 31.0
var elevation := 29.0
var zoom := 1.0
var subject: Node3D
var shown := -1
var cards: Array
var groups: Array
var group_mode := false
var label := Label.new()
var glow: Array[OmniLight3D] = []
var center := Vector3(0, 1.24, 0)
var frame_size := 8.55
var capturing := false
var staged := false

func _ready() -> void:
	var args := OS.get_cmdline_user_args()
	capturing = "--capture" in args
	cards = JSON.parse_string(FileAccess.get_file_as_string("res://library/index.json"))
	groups = JSON.parse_string(FileAccess.get_file_as_string("res://library/assemblies.json")).keys()
	ward.build()
	if ward.failed:
		get_tree().quit(1)
		return
	add_child(ward)
	add_child(view)
	view.projection = Camera3D.PROJECTION_ORTHOGONAL
	view.current = true
	view.far = 36.0
	view.near = 8.0
	prepare_lights()
	for pos in ward.lamp_sites:
		var flame := OmniLight3D.new()
		flame.light_color = Color("#ff942f")
		flame.omni_range = 3.6
		flame.light_energy = 1.95
		flame.position = pos + Vector3(0, 0.1, 0)
		add_child(flame)
		glow.append(flame)
		var light := MeshInstance3D.new()
		var quad := QuadMesh.new()
		quad.size = Vector2(1.85,1.85)
		var halo := ShaderMaterial.new()
		halo.shader = preload("res://godot/halo.gdshader")
		quad.material = halo
		light.mesh = quad
		light.position = pos
		light.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		ward.add_child(light)
	for register in [Vector3(3.0,1.62,-2.32),Vector3(-3.31,1.6,-1.6)]:
		var furnace := OmniLight3D.new()
		furnace.light_color = Color("#ff6127")
		furnace.light_energy = 0.86
		furnace.omni_range = 2.5
		furnace.position = register
		add_child(furnace)
		glow.append(furnace)
	add_child(label)
	label.position = Vector2(24,22)
	label.add_theme_font_size_override("font_size", 16)
	label.add_theme_color_override("font_color", Color("#efe2c2"))
	label.visible = not capturing
	show_item(-1)
	for arg in args:
		if arg.begins_with("--assembly=") and not capturing:
			var choice := groups.find(arg.trim_prefix("--assembly="))
			if choice < 0:
				push_error("Unknown assembly")
				get_tree().quit(1)
				return
			group_mode = true
			show_item(choice)
	if capturing:
		await take_photos()

func prepare_lights() -> void:
	var world := WorldEnvironment.new()
	var env := Environment.new()
	world.environment = env
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("#162125")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#bbd0de")
	env.ambient_light_energy = 0.28
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	var sky := Sky.new()
	var sky_mat := ProceduralSkyMaterial.new()
	sky_mat.sky_top_color = Color("#8495a7")
	sky_mat.ground_bottom_color = Color("#393232")
	sky_mat.ground_horizon_color = Color("#63554b")
	sky_mat.sky_horizon_color = Color("#928578")
	sky.sky_material = sky_mat
	env.sky = sky
	add_child(world)
	var sun := DirectionalLight3D.new()
	add_child(sun)
	sun.light_color = Color("#ffe1b5")
	sun.light_energy = 0.57
	sun.rotation_degrees = Vector3(-48, -35, 0)
	sun.shadow_enabled = true
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	sun.directional_shadow_max_distance = 46
	sun.shadow_bias = 0.14
	sun.shadow_normal_bias = 1.2
	sun.shadow_blur = 1.1
	var rim := DirectionalLight3D.new()
	add_child(rim)
	rim.rotation_degrees = Vector3(-29, 147, 0)
	rim.light_color = Color("#9dcdff")
	rim.light_energy = 0.38
	var ground := PlaneMesh.new()
	ground.size = Vector2(90,90)
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color("#1a2429")
	mat.roughness = 1
	mat.metallic_specular = 0
	ground.material = mat
	base.mesh = ground
	add_child(base)

func camera() -> void:
	var rot := Basis(Vector3.UP, deg_to_rad(turn)) * Basis(Vector3.RIGHT, deg_to_rad(-elevation))
	view.transform = Transform3D(rot, center + rot.z * 22.0)
	view.size = frame_size * zoom

func group_bounds(group: Node3D) -> Dictionary:
	var total := AABB()
	for part in group.get_children():
		var bounds: Dictionary = part.get_meta("bounds")
		var local_box := AABB(Supply.vec(bounds.min), Supply.vec(bounds.size))
		var box: AABB = part.transform * local_box
		total = box if total.size.is_zero_approx() else total.merge(box)
	return {"min": [total.position.x,total.position.y,total.position.z],
		"max": [total.end.x,total.end.y,total.end.z], "size": [total.size.x,total.size.y,total.size.z]}

func show_item(index: int) -> void:
	if subject:
		subject.free()
	shown = index
	zoom = 1.0
	staged = index == -1
	ward.visible = staged
	for light in glow:
		light.visible = staged
	if staged:
		center = Vector3(0, 1.30, 0)
		frame_size = 9.0
		base.position.y = -0.21
		turn = 30
		elevation = 31
		label.text = "River Ward     /     ← →  inspect pieces      •      drag to orbit      •      wheel to zoom      •      A  assemblies      •      H  hide controls"
	else:
		var record: Dictionary = {"id": groups[index]} if group_mode else cards[index]
		if group_mode:
			subject = studio.assembly(record.id)
		else:
			subject = studio.piece(record.id, int(record.revision), record.sha256)
		if not subject:
			push_error("Failed to stage " + str(record.id))
			get_tree().quit(1)
			return
		add_child(subject)
		var bounds: Dictionary = group_bounds(subject) if group_mode else subject.get_meta("bounds")
		center = (Supply.vec(bounds.min) + Supply.vec(bounds.max)) * 0.5
		base.position.y = bounds.min[1] - 0.006
		var size := Supply.vec(bounds.size)
		turn = 28
		elevation = 21 if size.y > 0.4 else 38
		if record.id == "sounding-bell":
			elevation = 13
		if record.id == "bronze-rail" or record.id == "pour-ladle":
			turn = 18
		var width := size.x * cos(deg_to_rad(turn)) + size.z * sin(deg_to_rad(turn))
		var across := size.z * cos(deg_to_rad(turn)) + size.x * sin(deg_to_rad(turn))
		var height := size.y * cos(deg_to_rad(elevation)) + across * sin(deg_to_rad(elevation))
		frame_size = maxf(width, height) * 1.16
		label.text = "%s     /     ← →  browse      •      A  pieces / assemblies      •      Home  room      •      drag to orbit      •      wheel to zoom" % (record.id if group_mode else subject.get_meta("supply_id"))
	camera()

func photo(file: String, crop: bool) -> bool:
	# Wait for the new scene and its shadows to finish before reading pixels.
	for i in range(4):
		await RenderingServer.frame_post_draw
	var image := get_viewport().get_texture().get_image()
	if crop:
		var side := mini(image.get_width(), image.get_height())
		image = image.get_region(Rect2i((image.get_width()-side)>>1, (image.get_height()-side)>>1, side, side))
		image.resize(512, 512, Image.INTERPOLATE_LANCZOS)
	image.convert(Image.FORMAT_RGB8)
	if image.save_png(file) != OK:
		push_error("Cannot write " + file)
		return false
	print("Photographed ", file)
	return true

func take_photos() -> void:
	if not await photo("res://previews/river-ward.png",false):
		get_tree().quit(1)
		return
	if "--room-only" in OS.get_cmdline_user_args():
		get_tree().quit()
		return
	for i in cards.size():
		var target := "res://previews/%s.png" % cards[i].sha256
		if FileAccess.file_exists(target) and not "--all" in OS.get_cmdline_user_args():
			continue
		show_item(i)
		if not await photo(target,true):
			get_tree().quit(1)
			return
	group_mode = true
	for i in groups.size():
		var target := "res://previews/%s-set.png" % groups[i]
		show_item(i)
		if not await photo(target,true):
			get_tree().quit(1)
			return
	print("Studio complete")
	get_tree().quit()

func _unhandled_input(event: InputEvent) -> void:
	if capturing:
		return
	if event is InputEventMouseMotion and event.button_mask & MOUSE_BUTTON_MASK_LEFT:
		turn -= event.relative.x * 0.4
		elevation = clampf(elevation + event.relative.y * 0.3, 4, 85)
	elif event is InputEventMouseButton and event.pressed:
		if event.button_index == MOUSE_BUTTON_WHEEL_UP:
			zoom = maxf(0.4, zoom / 1.1)
		if event.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			zoom = minf(2.4, zoom * 1.1)
	elif event is InputEventKey and event.pressed:
		var count := groups.size() if group_mode else cards.size()
		match event.keycode:
			KEY_A:
				group_mode = not group_mode
				show_item(0)
			KEY_RIGHT: show_item(wrapi(shown + 1, -1, count))
			KEY_LEFT: show_item(wrapi(shown - 1, -1, count))
			KEY_HOME: show_item(-1)
			KEY_H: label.visible = not label.visible
			KEY_ESCAPE: get_tree().quit()
	camera()

func _exit_tree() -> void:
	studio.dispose()
