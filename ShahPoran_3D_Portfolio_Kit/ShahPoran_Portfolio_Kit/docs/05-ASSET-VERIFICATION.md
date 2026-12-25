# Asset verification
- Blender version used: 4.3.2. Original model generated using included Python.
- GLB header and structure inspected: glTF 2.0, 735,248 bytes, 87 nodes, 77 meshes and nine animation clips (root plus eight Module_XX groups). Material extensions include transmission, IOR and emissive strength.
- Both assembled and exploded poses are rendered offline. Cycles denoising is disabled because the execution build lacks OpenImageDenoise; preview images may show some grain. Increase samples/enable denoising in a full Blender install for final imagery.
- Example web integration starts all nine clips together; it must be tested in the eventual Next.js application.
- Concept designs are illustrations only. Use actual project screenshots, identity, citations and details prior to release.
