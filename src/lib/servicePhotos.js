// Photorealistic service imagery. Each photo is shot on a pure white seamless
// background and blended with the card surface (mix-blend-multiply), so it reads
// as a transparent cut-out instead of a boxed rectangle.
const CUSTOM_HOME = "https://media.base44.com/images/public/699c758479c46f0580553750/c883575e19927156b4097f3f3aef1448_generated_image.png";
const RENOVATION = "https://media.base44.com/images/public/699c758479c46f0580553750/984ee655a575ff1b61b427f97a2df5ac_generated_image.png";
const ROOM_ADDITION = "https://media.base44.com/images/public/699c758479c46f0580553750/cae36ebb592f2a2f171144bcac1e27fc_generated_image.png";
const OUTDOOR_LIVING = "https://media.base44.com/images/public/699c758479c46f0580553750/50bbb21659eb77bd7296d62bce6a5680_generated_image.png";

export const CARPENTER_IMAGE = "https://media.base44.com/images/public/699c758479c46f0580553750/163f2ef55c2cf1a8ae1b122c7812e01a_generated_image.png";

export const SERVICE_PHOTOS = {
  "custom-homes": { src: CUSTOM_HOME, alt: "Newly built custom home in Brandon, Mississippi" },
  "custom-home-building": { src: CUSTOM_HOME, alt: "Newly built custom home in Brandon, Mississippi" },
  renovations: { src: RENOVATION, alt: "Renovated kitchen with quartz island and custom cabinetry" },
  "home-renovations": { src: RENOVATION, alt: "Renovated kitchen with quartz island and custom cabinetry" },
  additions: { src: ROOM_ADDITION, alt: "New room addition framed onto an existing Mississippi home" },
  "room-additions": { src: ROOM_ADDITION, alt: "New room addition framed onto an existing Mississippi home" },
  "outdoor-living": { src: OUTDOOR_LIVING, alt: "Covered outdoor living space with pergola and outdoor kitchen" },
};

export function getServicePhoto(service) {
  if (!service) return null;
  return SERVICE_PHOTOS[service.slug] || SERVICE_PHOTOS[service.icon] || null;
}