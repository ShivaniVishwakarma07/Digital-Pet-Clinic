import dog from "../../assets/pets/dog.webp";
import cat from "../../assets/pets/cat.webp";
import fish from "../../assets/pets/fish.webp";
import bird from "../../assets/pets/bird.webp";
import turtle from "../../assets/pets/turtle.webp";
import rabbit from "../../assets/pets/rabbit.webp";
import otherAnimal from "../../assets/pets/other_animal.png";

export const petImageFor = (species = "") => {
  const key = String(species).trim().toLowerCase();
  if (key.includes("dog")) return dog;
  if (key.includes("cat")) return cat;
  if (key.includes("fish")) return fish;
  if (key.includes("bird")) return bird;
  if (key.includes("turtle")) return turtle;
  if (key.includes("rabbit") || key.includes("bunny")) return rabbit;
  return otherAnimal;
};
