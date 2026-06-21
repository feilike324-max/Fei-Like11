export interface Metaobject {
  id: string;
  type: string;
  fields: { [key: string]: any };
}

export const INITIAL_METAOBJECTS_DATA: Metaobject[] = [
  {
    id: "meta_1",
    type: "BrandAmbasador",
    fields: {
      name: "Isabella Valli",
      bio: "Milanese model and sustainable linen designer.",
      photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200"
    }
  },
  {
    id: "meta_2",
    type: "StoreLocation",
    fields: {
      city: "Milan Flagship",
      hours: "Mon-Sat: 10:00 - 19:30",
      address: "Via Montenapoleone 12"
    }
  }
];
