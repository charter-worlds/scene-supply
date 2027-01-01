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

func piece(id: String, revision: int = 1, expected: String = "") -> Node3D:
	var ref := "%s@%d" % [id, revision]
	if not _templates.has(ref):
		var fresh := _build(id, revision, expected)
		if not fresh:
			return null
		_templates[ref] = fresh
	var model: Node3D = _templates[ref]
	if not expected.is_empty() and model.get_meta("sha256") != expected:
		return null
	return model.duplicate() as Node3D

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
		var item := piece(placement.id, int(placement.revision))
		if not item:
			group.free()
			return null
		group.add_child(item, true)
		item.position = vec(placement.at)
		item.rotation_degrees.y = placement.yaw
	return group

func dispose() -> void:
	for node in _templates.values():
		node.free()
	_templates.clear()
