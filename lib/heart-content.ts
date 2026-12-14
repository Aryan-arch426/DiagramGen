export const HEART_SOURCE = "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy";

// Short educational descriptions checked against OpenStax; these do not imply
// the source illustration has independently movable layers.
export const HEART_PARTS = [
  { name: "Right atrium", description: "Receives oxygen-poor blood returning from the body and passes it to the right ventricle." },
  { name: "Right ventricle", description: "Pumps oxygen-poor blood through the pulmonary trunk toward the lungs." },
  { name: "Left atrium", description: "Receives oxygen-rich blood from the lungs through the pulmonary veins." },
  { name: "Left ventricle", description: "Pumps oxygen-rich blood into the aorta and out to the body." },
  { name: "Aorta", description: "The large artery that carries blood from the left ventricle to the body." },
  { name: "Pulmonary arteries", description: "Carry blood from the right side of the heart toward the lungs." },
  { name: "Pulmonary veins", description: "Carry blood from the lungs to the left atrium." },
  { name: "Tricuspid valve", description: "Between the right atrium and right ventricle; helps prevent blood flowing backward." },
  { name: "Mitral valve", description: "Between the left atrium and left ventricle; helps prevent blood flowing backward." },
] as const;
