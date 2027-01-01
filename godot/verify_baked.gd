extends SceneTree
## This script can be copied into an empty project with only the baked directory.
## It checks the complete River Ward example.

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	var folder := "res://scenery" if args.is_empty() else args[0]
	var pieces := 0
	var sets := 0
	for file in DirAccess.get_files_at(folder):
		if file.get_extension() != "scn":
			continue
		var path := folder.path_join(file)
		if not ResourceLoader.get_dependencies(path).is_empty():
			push_error("Dependency in "+file)
			quit(1)
			return
		var model := load(path) as PackedScene
		if not model:
			quit(1)
			return
		var instance := model.instantiate()
		var meshes := instance.find_children("*","MeshInstance3D",true,false)
		var valid := not meshes.is_empty()
		var coated := false
		for mesh in meshes:
			valid = valid and mesh.mesh != null and mesh.mesh.get_surface_count()>0
			for i in mesh.mesh.get_surface_count():
				var material = mesh.get_active_material(i)
				valid = valid and material != null
				if material is ShaderMaterial:
					var field = material.get_shader_parameter("field")
					valid = valid and material.shader != null and field is Texture2D and field.get_width()==736
					coated = true
		valid = valid and coated
		for type_name in ["Marker3D","CollisionShape3D"]:
			valid = valid and not instance.find_children("*",type_name,true,false).is_empty()
		if file=="set-night-repairs.scn":
			valid = valid and meshes.size()==5
		instance.free()
		if not valid:
			push_error("Incomplete scene "+file)
			quit(1)
			return
		if file.begins_with("set-"):
			sets+=1
		else:
			pieces+=1
	print("Loaded ",pieces," pieces and ",sets," sets with art, materials, markers and collision")
	quit(0 if pieces==24 and sets==30 else 1)
