extends SceneTree
## Bake verified packs to standalone Godot scenes. No renderer or editor required.

const Supply = preload("res://godot/supply.gd")

func _initialize() -> void:
	bake.call_deferred()

func fail(reason: String) -> void:
	printerr("Cannot bake. ",reason)
	quit(1)

func own_children(parent: Node, scene: Node) -> void:
	for child in parent.get_children():
		child.owner = scene
		if child.has_meta("stock_mesh"): child.remove_meta("stock_mesh")
		own_children(child, scene)

func save(scene: Node3D, dest: String) -> bool:
	if not scene:
		return false
	own_children(scene, scene)
	var packed := PackedScene.new()
	var status := packed.pack(scene)
	scene.free()
	if status != OK or ResourceSaver.save(packed, dest, ResourceSaver.FLAG_COMPRESS) != OK:
		return false
	# No project-local references. Moving just this file must be sufficient.
	return ResourceLoader.get_dependencies(dest).is_empty()

func safe_id(id: String) -> bool:
	return id.is_valid_filename() and not id.begins_with(".") and id.to_snake_case().replace("_","-") == id

func bake() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size()!=2 or not args[0].is_absolute_path() or not args[1].is_absolute_path():
		fail("Supply absolute input pack and new output folder paths after --")
		return
	var dir := args[0].simplify_path()
	var out := args[1].simplify_path()
	if DirAccess.dir_exists_absolute(out) or FileAccess.file_exists(out):
		fail("Choose a fresh destination")
		return
	var lock_file := dir.path_join("supply.lock.json")
	if not FileAccess.file_exists(lock_file):
		fail("Missing supply.lock.json")
		return
	var manifest: Variant = JSON.parse_string(FileAccess.get_file_as_string(lock_file))
	if not manifest is Dictionary or manifest.get("format")!="scene-supply/pack-2":
		fail("Expected a Scene Supply pack")
		return
	var expected := ["assemblies.json","supply.gd"]
	for layer in Supply.FINISH_FILES:
		if manifest.files.get(".finish/"+layer) != FileAccess.get_sha256("res://godot/finish/"+layer):
			fail("The pack and this installation use different material files")
			return
		expected.append(".finish/"+layer)
	var models: Dictionary = {}
	for ref in manifest.selection:
		var split := str(ref).split("@")
		if split.size()!=2 or not safe_id(split[0]) or not split[1].is_valid_int() or int(split[1])<1:
			fail("Invalid reference")
			return
		var prefix := split[0]+"/r"+split[1]
		expected.append(prefix+"/record.json")
		expected.append(prefix+"/asset.glb")
		models[ref]=split
	for file in expected:
		if not FileAccess.file_exists(dir.path_join(file)) or manifest.files.get(file)!=FileAccess.get_sha256(dir.path_join(file)):
			fail("Missing or changed " + file)
			return
	var plans: Variant = JSON.parse_string(FileAccess.get_file_as_string(dir.path_join("assemblies.json")))
	if not plans is Dictionary:
		fail("Missing assembly list")
		return
	for id in plans:
		if not safe_id(id):
			fail("Invalid assembly ID")
			return
		for part in plans[id]:
			if not models.has("%s@%d" % [part.id,int(part.revision)]):
				fail("Unpinned assembly member")
				return
	if DirAccess.make_dir_recursive_absolute(out) != OK:
		fail("Cannot create output directory")
		return
	var supply := Supply.new(dir)
	for ref in models:
		var split: PackedStringArray = models[ref]
		var part := supply.piece(split[0], int(split[1]))
		var name := "%s-r%s.scn" % [split[0],split[1]]
		if not save(part,out.path_join(name)):
			supply.dispose()
			fail("Check resource dependencies in " + name)
			return
	for id in plans:
		var group := supply.assembly(id)
		if not save(group,out.path_join("set-"+id+".scn")):
			supply.dispose()
			fail("Cannot pack " + id)
			return
	supply.dispose()
	print("Baked ",models.size()," pieces and ",plans.size()," assemblies without external resources")
	quit()
