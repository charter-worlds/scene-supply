extends RefCounted
## Copy via the pack command. Models are read directly, no editor import required.
## Call dispose() after building to clear the template cache.

var library_path: String
var _templates: Dictionary = {}

func _init(root: String = "") -> void:
	library_path = root if not root.is_empty() else get_script().resource_path.get_base_dir()

static func vec(a: Array) -> Vector3:
	return Vector3(a[0], a[1], a[2])

func _build(id: String, revision: int, expected: String) -> Node3D:
	if not id.is_valid_filename() or id.begins_with(".") or revision < 1:
		return null
	var dir := library_path.path_join(id).path_join("r%d" % revision)
	var file := dir.path_join("asset.glb")
	var meta := dir.path_join("record.json")
	if not FileAccess.file_exists(meta) or not FileAccess.file_exists(file):
		return null
	var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(meta))
	if not raw is Dictionary or raw.get("format") != "scene-supply/1" or raw.get("id") != id:
		return null
	if int(raw.revision) != revision or raw.sha256 != FileAccess.get_sha256(file):
		return null
	if not expected.is_empty() and expected != raw.sha256:
		return null
	var state := GLTFState.new()
	var doc := GLTFDocument.new()
	if doc.append_from_buffer(FileAccess.get_file_as_bytes(file), "", state) != OK:
		return null
	var visual := doc.generate_scene(state)
	if visual == null:
		return null
	var piece := Node3D.new()
	piece.name = id
	piece.set_meta("supply_id", "%s@%d" % [id, revision])
	piece.set_meta("river_ward", raw.source.get("scope") == "cc-by-4.0" and raw.source.get("author") == "Charter Worlds" and raw.source.get("origin","").begins_with("River Ward · kit/river.mjs"))
	piece.set_meta("surface", raw.surface)
	piece.set_meta("sha256", raw.sha256)
	piece.set_meta("bounds", raw.bounds)
	visual.name = "Art"
	piece.add_child(visual)
	var points := Node3D.new()
	points.name = "Anchors"
	piece.add_child(points)
	for point in raw.anchors:
		var marker := Marker3D.new()
		marker.name = point.id
		marker.position = vec(point.at)
		marker.set_meta("kind", point.kind)
		marker.set_meta("normal", vec(point.normal))
		points.add_child(marker)
	if not raw.colliders.is_empty():
		var body := StaticBody3D.new()
		body.name = "Solid"
		body.set_meta("surface", raw.surface)
		piece.add_child(body)
		for box in raw.colliders:
			var shape := BoxShape3D.new()
			shape.size = vec(box.size)
			var collision := CollisionShape3D.new()
			collision.shape = shape
			collision.position = vec(box.center)
			body.add_child(collision)
	return piece

func piece(id: String, revision: int = 1, expected: String = "", apply_finish := true) -> Node3D:
	var ref := "%s@%d" % [id, revision]
	if not _templates.has(ref):
		var fresh := _build(id, revision, expected)
		if not fresh:
			return null
		_templates[ref] = fresh
	var model: Node3D = _templates[ref]
	if not expected.is_empty() and model.get_meta("sha256") != expected:
		return null
	var result := model.duplicate() as Node3D
	if apply_finish and result.get_meta("river_ward"): shade(result)
	return result

## Give both pieces the same parent. Rotate the guest first. This preserves
## yaw and rejects different kinds and non-opposing faces without moving it.
static func join(host: Node3D, host_id: String, guest: Node3D, guest_id: String) -> bool:
	if host == guest or host.get_parent() != guest.get_parent():
		return false
	var a := host.get_node_or_null("Anchors/" + host_id) as Marker3D
	var b := guest.get_node_or_null("Anchors/" + guest_id) as Marker3D
	if not a or not b or a.get_meta("kind") != b.get_meta("kind"):
		return false
	var na: Vector3 = host.basis * a.get_meta("normal")
	var nb: Vector3 = guest.basis * b.get_meta("normal")
	if na.normalized().dot(nb.normalized()) > -0.99999:
		return false
	guest.position = host.transform * a.position - guest.basis * b.position
	return true

## Recipes keep each part's transform local to a common origin. A repeated post
## creates an independent instance while sharing the loaded mesh.
func assembly(id: String) -> Node3D:
	var file := library_path.path_join("assemblies.json")
	if not FileAccess.file_exists(file):
		return null
	var plans: Variant = JSON.parse_string(FileAccess.get_file_as_string(file))
	if not plans is Dictionary or not plans.has(id):
		return null
	var group := Node3D.new()
	group.name = id
	for placement in plans[id]:
		var item := piece(placement.id, int(placement.revision), "", false)
		if not item:
			group.free()
			return null
		group.add_child(item, true)
		item.position = vec(placement.at)
		item.rotation_degrees.y = placement.yaw
	shade(group)
	return group

func dispose() -> void:
	for node in _templates.values():
		node.free()
	_templates.clear()

const FINISH_FILES = ["patina.gdshader","wood.png","iron.png","bronze.png","slate.png","CREDITS.md"]
var sheets := {}
var _shader: Shader

# Use the shader shipped with this script. A foreign pack never supplies
# executable shader code to the baker. All resources embed in the saved scene.
func _load_finish() -> bool:
	if _shader: return true
	var base: String = get_script().resource_path.get_base_dir()
	var folder := base.path_join(".finish" if DirAccess.dir_exists_absolute(base.path_join(".finish")) else "finish")
	var shader_file := folder.path_join("patina.gdshader")
	if not FileAccess.file_exists(shader_file): return false
	for name in ["slate","wood","bronze","iron"]:
		var pixels := Image.load_from_file(folder.path_join(name+".png"))
		if pixels == null: return false
		pixels.generate_mipmaps()
		sheets[["slate","wood","bronze","iron"].find(name)] = ImageTexture.create_from_image(pixels)
	_shader = Shader.new()
	_shader.code = FileAccess.get_file_as_string(shader_file)
	return true

## Call after placing a custom room. Footprints are stored in room space so
## moving the baked assembly cannot drag its contact shadows over the floor.
func shade(room: Node3D) -> void:
	var parts := [room] if room.has_meta("supply_id") else room.get_children()
	if not _load_finish(): return
	var corners := PackedVector4Array()
	var axes := PackedVector4Array()
	for part in parts:
		if not part.get_meta("river_ward",false): continue
		if not part.has_node("Solid") or "floor" in str(part.get_meta("supply_id")):
			continue
		for box in part.get_node("Solid").get_children():
			var half: Vector3 = box.shape.size * .5
			var at: Vector3 = part.transform * box.position
			if at.y - half.y > .06: continue
			corners.append(Vector4(at.x,at.z,half.x,half.z))
			axes.append(Vector4(part.basis.x.x,part.basis.x.z,part.basis.z.x,part.basis.z.z))
	var count := mini(64,corners.size())
	corners.resize(64)
	axes.resize(64)
	for part in parts:
		if not part.get_meta("river_ward",false): continue
		var key: String = part.get_meta("supply_id").split("@")[0]
		var pos: Vector3 = part.position
		for mesh in part.get_node("Art").find_children("*","MeshInstance3D",true,false):
			# Surface overrides keep renderer references alive during a headless
			# physics unload. Give the part its own surfaces instead.
			var base_mesh: Mesh = mesh.get_meta("stock_mesh",mesh.mesh)
			mesh.set_meta("stock_mesh",base_mesh)
			var painted: Mesh = base_mesh.duplicate()
			for i in base_mesh.get_surface_count():
				var src := base_mesh.surface_get_material(i) as StandardMaterial3D
				if not src: continue
				var k := src.resource_name
				if k.is_empty(): k = mesh.mesh.surface_get_name(i)
				if k in ["ember","amber","pitch","rope"]: continue
				var family := 0
				if k in ["heartwood","honey","oak"]: family=1
				elif k in ["bronze","brass","patina","verdigris"]: family=2
				elif k in ["iron","steel"]: family=3
				var finish := ShaderMaterial.new()
				finish.shader = _shader
				finish.set_shader_parameter("installed",part.basis)
				finish.set_shader_parameter("placement",pos)
				finish.set_shader_parameter("field",sheets[family])
				finish.set_shader_parameter("pigment",src.albedo_color)
				finish.set_shader_parameter("family",family)
				finish.set_shader_parameter("metal",src.metallic)
				finish.set_shader_parameter("matte",src.roughness)
				finish.set_shader_parameter("upgrain",key in ["oak-door","water-cask","shop-stool"])
				finish.set_shader_parameter("offset",Vector3(cos(pos.x*7.+pos.z),sin(pos.z*2.+pos.x),cos(pos.z)))
				finish.set_shader_parameter("flue",key=="vent-wall")
				finish.set_shader_parameter("post_height",2.24 if key=="bell-yoke" else (.694 if key=="fitters-bench" else -1.0))
				if key.ends_with("floor"):
					finish.set_shader_parameter("apron",true)
					finish.set_shader_parameter("bounds_xz",corners)
					finish.set_shader_parameter("axes",axes)
					finish.set_shader_parameter("shadow_count",count)
				painted.surface_set_material(i,finish)
			mesh.mesh = painted
