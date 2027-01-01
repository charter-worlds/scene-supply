shader_type spatial;
render_mode unshaded, blend_add, shadows_disabled, depth_draw_never;

void vertex() {
	// Face the camera and come just forward of the lamp cage.
	MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0], INV_VIEW_MATRIX[1], INV_VIEW_MATRIX[2], MODEL_MATRIX[3]);
	MODELVIEW_MATRIX[3].z += 0.22;
}

void fragment() {
	float d = length(UV - vec2(0.5)) * 2.0;
	ALBEDO = vec3(1.0, 0.5, 0.125);
	ALPHA = 0.38 * exp(-5.0 * d) * (1.0 - smoothstep(0.7, 1.0, d));
}
