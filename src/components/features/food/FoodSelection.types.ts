export interface FoodItem {
  id: number;
  name: string;
  image: string;
  price: number;
}

export const foodList: FoodItem[] = [
  {
    id: 1,
    name: "Combo Single PopCorn Sweet  32Oz - Pepsi 22Oz",
    image: "/PopDrink1.jpg",
    price: 85000,
  },
  {
    id: 2,
    name: "Combo Couple PopCorn Sweet  32Oz - Pepsi 22Oz",
    image: "/PopDrink2.jpg",
    price: 120000,
  },
  {
    id: 3,
    name: "Pepsi 22Oz",
    image: "/drink1.jpg",
    price: 40000,
  },
  {
    id: 4,
    name: "PopCorn Sweet  320z",
    image: "/pop1.jpg",
    price: 60000,
  },
];