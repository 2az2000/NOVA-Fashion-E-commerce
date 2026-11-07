/** Public API of the garments feature (consumed by hero/scene and studio). */
export { GarmentModel, type GarmentModelProps } from "./garment-model";
export { createGarmentUniforms, type GarmentUniforms } from "./materials/garment-uniforms";
export { scenePalette, fabricColorways } from "./materials/palette";
export { createChromeMaterial } from "./materials/fabric-material";
export { garmentSpecs, type GarmentSegments, type GarmentSpec } from "./specs";
