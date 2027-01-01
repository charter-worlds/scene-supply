# What needs to survive a room change

A level designer should be able to replace the slate walk with oak, move a doorway and take an older version of the room to a disconnected machine. The test is an unbroken floor, a usable opening and an intact scene.

## Research grounding

The studies below motivate features to test. They do not establish how quickly an environment artist will build a room with this library.

- Ka-Ping Yee, Kirsten Swearingen, Kevin Li and Marti Hearst (2003), [Faceted Metadata for Image Search and Browsing](https://courses.ischool.berkeley.edu/i247/f05/readings/Yee_Flamenco_CHI03.pdf). Most participants preferred browsing with facets even where tasks took longer. Put text search first and let artists narrow the results by material, connector or width.
- Matthew Fisher and Pat Hanrahan (2010), [Context-Based Search for 3D Models](https://www.graphics.stanford.edu/~mdfisher/papers/contextSearch.pdf). The surrounding scene helped retrieval, with some mismatches in orientation. Use the anchor filter to find candidates, then check opposing normals during placement. A matching tag alone cannot guarantee fit.
- Adrian Secord, Jingwan Lu, Adam Finkelstein, Manish Singh and Andrew Nealen (2011), [Perceptual Models of Viewpoint Preference](https://gfx.cs.princeton.edu/pubs/Secord_2011_PMO/secord2011.pdf). Visible surface area strongly predicted preferred viewpoints for the objects studied. Raise the catalog camera for low objects, then let artists orbit the actual geometry.
- R. Kenny Jones, Theresa Barton, Xianghao Xu, Kai Wang, Ellen Jiang, Paul Guerrero, Niloy J. Mitra and Daniel Ritchie (2020), [ShapeAssembly](https://rkjones4.github.io/pdf/shapeAssembly.pdf). Their attachments locate a point on each of two parts in local coordinates. Store both ends of each joint, so the same door can be fitted after the room rotates.
- Khronos 3D Formats Working Group (2021), [glTF 2.0, §3.4](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#coordinate-system-and-units). glTF defines a right-handed, metre-based, Y-up frame. Keep those coordinates all the way into Godot. The 2 m bay and 1 mm fit tolerance are decisions for River Ward.
- Luc Moreau and Paolo Missier, editors (2013), [PROV-DM](https://www.w3.org/TR/prov-dm/). The provenance model distinguishes entities, activities and agents. Record who made a revision, its inputs and its tool. A procedural workflow can add its fingerprint, seed and settings without shipping machine-local paths.
- J. Kunze, J. Littman, E. Madden, J. Scancella and C. Adams (2018), [RFC 8493, BagIt](https://www.rfc-editor.org/rfc/rfc8493.html#section-2.1.3). Its payload manifest inventories files with checksums. Use a small project-specific lock to verify copies of the GLB, placement record and adapter together.

## Responsibility

Scene Supply owns reusable static geometry, attribution and attachment points. A producer can use any authoring software that emits a GLB within the supported profile. A game decides how to animate a hinge, which surfaces are walkable and when an object makes a sound. The optional Godot bake embeds each piece or complete assembly in a single native scene with no external references. A marker only records a local position, direction and purpose.

## Acceptance in the studio

1. Find oak by material, then find both parts of the bell assembly by suspension point. Pick them without losing the query. Open the collection on a second machine from a packed directory.
2. Swap a slate tile for oak under a rotated parent. The contact plane and edge joints should remain coincident. Inspect lighting along the seam at grazing angles.
3. Hang the door by the lower hinge. Both pins must meet through the full arc. Test the leaf boxes against the stone at 5° intervals. Sweep a 0.62 m wide, 1.85 m high capsule down the centre of the open threshold and repeat with the door closed.
4. Change one model and import as a new revision. An older selection must still resolve to the earlier file. Changing a file under an existing pack must fail verification.

An anchor join solves placement at one point. It makes no guarantee about swept volume, architectural code, free space for adjacent props or scene-wide pathfinding. Each assembly needs its own tests.
