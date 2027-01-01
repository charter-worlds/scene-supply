extends Node3D

const Supply = preload("res://godot/supply.gd")
var original := "--original" in OS.get_cmdline_user_args()
var supply := Supply.new("res://library")
var failed := false
var arch: Node3D
var door: Node3D
var frame: Node3D
var bell: Node3D
var rail: Node3D
var post: Node3D
var other: Node3D
var lamp_sites: Array[Vector3] = []

func place(id: String, x: float, z: float, yaw := 0.0, y := 0.0) -> Node3D:
	var model := supply.piece(id, 2 if id in ["arch-doorway","bell-yoke","fitters-bench","forge-wall","oak-floor","slate-floor","vent-wall"] and not original else 1, "", false)
	if not model:
		failed = true
		push_error("Missing or damaged " + id)
		return null
	add_child(model, true)
	model.position = Vector3(x, y, z)
	model.rotation_degrees.y = yaw
	return model

func fit(host: Node3D, a: String, part: Node3D, b: String) -> void:
	if not Supply.join(host, a, part, b):
		failed = true
		push_error("Bad join " + a + " to " + b)

func lantern(x: float, z: float) -> void:
	var item := place("watch-lantern", x, z, -13)
	lamp_sites.append(item.transform * item.get_node("Anchors/flame").position)

func build() -> void:
	for row in range(3):
		for col in range(4):
			var tile := "oak-floor" if row == 2 else "slate-floor"
			if row == 1 and col == 2:
				tile = "drain-floor"
			place(tile, -3+2*col, -2+2*row, 90.0*((col+row)%4))
	place("forge-wall", -3, -2.8)
	arch = place("arch-doorway", -1, -2.8)
	place("forge-wall", 1, -2.8)
	place("vent-wall", 3, -2.8)
	place("vent-wall", -3.8, -1.6, 90)
	place("forge-wall", -3.8, 0.4, 90)
	door = place("oak-door", 0, 0)
	fit(arch, "lower-hinge", door, "lower-hinge")
	door.rotation_degrees.y = -78
	frame = place("bell-yoke", 1.86, -1.04, -16)
	bell = place("sounding-bell", 0, 0, -16)
	fit(frame, "axle", bell, "crown")
	var bench := place("fitters-bench",-3.0,-1.06,90)
	var vise := place("bench-vise",0,0,90)
	fit(bench, "vise", vise, "foot")
	var lamp := place("watch-lantern",0,0,90)
	fit(bench,"lamp",lamp,"foot")
	lamp_sites.append(lamp.transform * lamp.get_node("Anchors/flame").position)
	place("shop-stool",-2.11,-0.86,-6)
	place("water-cask",-3.19,0.49)
	place("winding-drum", -2.29, 1.56, 14)
	place("tool-chest", 3.17, 0.70, -25)
	place("pour-ladle", 2.39, 1.68, -24)
	post = place("rail-post", -3.66, 2.72)
	rail = place("bronze-rail", 0, 0)
	fit(post, "east-low", rail, "west-low")
	other = place("rail-post", 0, 0)
	fit(rail, "east-low", other, "west-low")
	place("smith-anvil", 0.17, -1.75, -22)
	lantern(3.41, -1.78)
	lantern(-1.10, 2.41)
	if not original: supply.shade(self)
	supply.dispose()
