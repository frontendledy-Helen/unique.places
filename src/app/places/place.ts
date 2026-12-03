export type Place = {
  id: string;
  name: string;
  category: string;
  city: string;
  country: string;
  rating: number;
  priceLevel: number;
  tags: string[];

  badge: string | null;
  shortDescription: string;
  description: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  isPublished: boolean;
};

export type PlaceCategory = {
  hotel: string,
  restaurant: string,
  spa: string,
  entertainment: string,
  nature: string,
  culture: string,
  architecture: string,
}
