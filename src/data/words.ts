import type { Word } from "../engine/round.ts";
// category | hint | words
const RAW = `anime|Anime character|Naruto,Goku,Luffy,Levi,Pikachu,Saitama
anime|Anime series|Bleach,Death Note,One Piece,Demon Slayer,Haikyu,Doraemon
superheroes|Comic hero|Batman,Iron Man,Thor,Hulk,Flash,Superman
superheroes|Comic villain|Joker,Thanos,Loki,Venom,Magneto,Ultron
indian-culture|Festival|Diwali,Holi,Navratri,Onam,Pongal,Eid
indian-culture|Traditional item|Saree,Rangoli,Diya,Turban,Mehndi,Sitar
games|Video game|Minecraft,Tetris,Valorant,FIFA,Roblox,Fortnite
sports|Sport|Cricket,Football,Kabaddi,Tennis,Hockey,Chess
movies|Film or show|Sholay,Titanic,Lagaan,Friends,Avatar,Inception
food|Something you eat|Pizza,Samosa,Dosa,Biryani,Jalebi,Burger
animals|Wild animal|Tiger,Elephant,Giraffe,Panda,Kangaroo,Wolf
places|Well-known place|India,Japan,Paris,Egypt,Goa,London
technology|Gadget|Laptop,Router,Drone,Smartwatch,Printer,Camera
music|Musical instrument|Guitar,Tabla,Flute,Piano,Violin,Drums
mythology|Mythological figure|Zeus,Hanuman,Odin,Arjuna,Anubis,Medusa`;

export const WORDS: Word[] = RAW.split("\n").flatMap(line => {
  const [categoryId, hint, list] = line.split("|");
  return list.split(",").map(word => ({ id: `${categoryId}:${word}`, word, categoryId, hint }));
});
