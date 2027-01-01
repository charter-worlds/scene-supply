extends SceneTree

const Supply = preload("res://godot/supply.gd")
const Ward = preload("res://godot/ward.gd")
var checks := 0
var failures := 0
var ward := Ward.new()

func check(ok: bool, msg: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		push_error("FAIL " + msg)

func _initialize() -> void:
	run.call_deferred()

func paired(a: Node3D, a_id: String, b: Node3D, b_id: String) -> bool:
	return a.get_node("Anchors/" + a_id).global_position.distance_to(
		b.get_node("Anchors/" + b_id).global_position) < 0.001

func blocked(x: float) -> bool:
	var capsule := CapsuleShape3D.new()
	capsule.height = 1.85
	capsule.radius = 0.31
	var query := PhysicsShapeQueryParameters3D.new()
	query.shape = capsule
	var space := ward.get_world_3d().direct_space_state
	for step in 31:
		var where := Vector3(x, 0.945, -3.4 + step * 0.05)
		query.transform = Transform3D(Basis.IDENTITY, where)
		if not space.intersect_shape(query,1).is_empty():
			return true
	return false

func measure(art: Node3D) -> AABB:
	var box := AABB()
	var first := true
	var inverse := art.get_parent_node_3d().global_transform.affine_inverse()
	for node in art.find_children("*", "MeshInstance3D", true, false) + [art]:
		if node is MeshInstance3D:
			var xform: Transform3D = inverse * node.global_transform
			for surface in node.mesh.get_surface_count():
				for point in node.mesh.surface_get_arrays(surface)[Mesh.ARRAY_VERTEX]:
					var v: Vector3 = xform * point
					box = AABB(v,Vector3.ZERO) if first else box.expand(v)
					first = false
	return box

func run() -> void:
	var supply := Supply.new("res://library")
	var rows: Array = JSON.parse_string(FileAccess.get_file_as_string("res://library/index.json"))
	check(rows.size()>=14, "base kit present")
	check(supply.piece("../absent") == null, "invalid path")
	check(supply.piece("oak-door",1,"wrong")==null, "bad digest before caching")
	for r in rows:
		var item := supply.piece(r.id, int(r.revision), r.sha256)
		check(item!=null, "load " + r.id)
		if not item:
			continue
		root.add_child(item)
		var bounds := measure(item.get_node("Art"))
		var data: Dictionary = item.get_meta("bounds")
		check(bounds.position.distance_to(Supply.vec(data.min)) < 0.001 and
			bounds.end.distance_to(Supply.vec(data.max)) < 0.001, "imported bounds " + r.id)
		item.free()
	check(supply.piece("oak-door",1,"wrong")==null, "bad digest in cache")
	var recipes: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://library/assemblies.json"))
	check(supply.assembly("absent")==null, "unknown recipe")
	for id in recipes:
		var group := supply.assembly(id)
		check(group != null and group.get_child_count() == recipes[id].size(), "recipe " + id)
		if group:
			for i in group.get_child_count():
				var part := group.get_child(i) as Node3D
				var item: Dictionary = recipes[id][i]
				check(part.position.distance_to(Supply.vec(item.at))<0.001 and
					part.get_meta("supply_id")==item.id+"@"+str(int(item.revision)) and
					part.basis.is_equal_approx(Basis(Vector3.UP,deg_to_rad(item.yaw))), "recipe member "+id)
			group.free()
	var sample := Node3D.new()
	root.add_child(sample)
	sample.rotation_degrees.y = 90
	sample.position = Vector3(18,4,6)
	for angle in [0,90,180,270]:
		var stone := supply.piece("slate-floor")
		var oak := supply.piece("oak-floor")
		sample.add_child(stone)
		sample.add_child(oak)
		stone.rotation_degrees.y = angle
		oak.rotation_degrees.y = angle
		check(Supply.join(stone,"east",oak,"west") and paired(stone,"east",oak,"west"), "floor edge")
		check(absf(stone.position.distance_to(oak.position)-2)<0.001, "two metre pitch")
		for tile in [stone,oak]:
			var body: CollisionShape3D = tile.get_node("Solid").get_child(0)
			check(absf(body.global_position.y + body.shape.size.y*0.5 - 4)<0.001,"floor contact plane")
		var before := oak.transform
		check(not Supply.join(stone,"east",oak,"east") and oak.transform==before, "reject parallel faces")
		stone.free()
		oak.free()
	var middle := supply.piece("rail-post")
	var span := supply.piece("bronze-rail")
	var end := supply.piece("rail-post")
	for part in [middle,span,end]:
		sample.add_child(part)
	span.rotation_degrees.y = -90.0
	check(Supply.join(middle,"south-low",span,"west-low") and
		Supply.join(span,"east-low",end,"north-low"), "corner fit")
	check(paired(middle,"south-high",span,"west-high") and
		paired(span,"east-high",end,"north-high"), "corner upper sockets")
	check(end.position.distance_to(Vector3(0,0,2)) < 0.001, "corner rail pitch")
	sample.free()
	supply.dispose()
	ward.build()
	root.add_child(ward)
	check(not ward.failed, "assemble")
	for height in ["low","high"]:
		check(paired(ward.post,"east-"+height,ward.rail,"west-"+height), "left rail "+height)
		check(paired(ward.rail,"east-"+height,ward.other,"west-"+height), "right rail "+height)
	check(paired(ward.frame,"axle",ward.bell,"crown"),"bell hangs")
	var original := ward.bell.transform
	check(not Supply.join(ward.arch,"upper-hinge",ward.bell,"crown") and
		ward.bell.transform==original, "reject incompatible join")
	await physics_frame
	await physics_frame
	for angle in range(0,91,5):
		ward.door.rotation_degrees.y = -angle
		for pin in ["lower-hinge","upper-hinge"]:
			check(paired(ward.arch,pin,ward.door,pin),"hinge at "+str(angle))
		# Check the collider sweep at each sample against the actual arch.
		var overlaps := false
		for b in ward.door.get_node("Solid").get_children():
			var test := PhysicsShapeQueryParameters3D.new()
			test.shape = b.shape
			test.transform = b.global_transform
			test.exclude = [ward.door.get_node("Solid").get_rid()]
			for hit in ward.get_world_3d().direct_space_state.intersect_shape(test):
				if hit.collider == ward.arch.get_node("Solid"):
					print("Overlap ", angle, " door ", b.get_index(), " arch ", hit.shape, " center ", b.global_position)
					overlaps = true
		check(not overlaps, "swing clears stone at "+str(angle))
	await physics_frame
	await physics_frame
	check(not blocked(-1.0),"open passage")
	check(blocked(1.0),"stone stops capsule")
	ward.door.rotation_degrees.y = 0
	await physics_frame
	await physics_frame
	check(blocked(-1.0),"closed passage")
	ward.free()
	print("Scene Supply checks ", checks, " failures ", failures)
	quit(1 if failures else 0)
