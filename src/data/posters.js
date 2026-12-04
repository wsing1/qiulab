// Source filenames record the user-supplied originals. A reference credit is taken from the filename.
const originals = import.meta.glob('../assets/archive/originals/*', { eager: true, query: '?url', import: 'default' });
const thumbnails = import.meta.glob('../assets/archive/thumbnails/*.png', { eager: true, query: '?url', import: 'default' });

export const posters = [
  { id: "horizon", file: "horizon.jpg", title: "Horizon", originalName: "_Horizon_ Limited edition By Steven Quinn – Leontia Gallery.jpg", reference: true, credit: "Steven Quinn · Leontia Gallery" },
  { id: "side-by-side", file: "side-by-side.png", title: "as社团海报设计", originalName: "as社团海报设计.png" },
  { id: "doorway-at-sea", file: "doorway-at-sea.jpg", title: "Back view on the woman standing in the sea next to the doorway", originalName: "Back view on the woman standing in the sea next to the doorway. Surreal context. Nicely fits for book cover.jpg", reference: true },
  { id: "schody", file: "schody.jpg", title: "Schody", originalName: "Plakat _ Surrealistyczny Kolaż _ Schody 3871209 - Pakamera.pl.jpg", reference: true, credit: "Pakamera.pl" },
  { id: "sky-underfoot", file: "sky-underfoot.png", title: "Sky Underfoot", originalName: "sky-underfoot.png" },
  { id: "surreal-moon", file: "surreal-moon.jpg", title: "Surreal Moon Art", originalName: "Surreal Moon Art - Etsy.jpg", reference: true, credit: "Etsy" },
  { id: "the-sea-is-elsewhere", file: "the-sea-is-elsewhere.png", title: "The Sea Is Elsewhere", originalName: "the-sea-is-elsewhere.png" },
  { id: "the-truman-show", file: "the-truman-show.png", title: "The Truman Show", originalName: "the-truman-show.png" },
  { id: "retro-thriller", file: "retro-thriller.png", title: "复古惊悚电影海报", originalName: "复古惊悚电影海报.png" },
  { id: "gulou", file: "gulou.png", title: "鼓楼校区", originalName: "鼓楼校区.png" },
  { id: "deconstruction", file: "deconstruction.png", title: "解构类尝试", originalName: "解构类尝试.png" },
  { id: "fern-and-roller", file: "fern-and-roller.png", title: "蕨脉与滚轮的生长秩序", originalName: "蕨脉与滚轮的生长秩序.png" },
  { id: "green-book", file: "green-book.png", title: "绿皮书", originalName: "绿皮书.png" },
  { id: "observatory", file: "observatory.png", title: "南大天文台", originalName: "南大天文台.png" },
  { id: "1", file: "1.jpg", title: "1", originalName: "1.jpg", reference: true },
  { id: "xianlin", file: "xianlin.png", title: "仙林", originalName: "仙林.png" },
  { id: "zifeng-tower", file: "zifeng-tower.png", title: "紫峰大厦", originalName: "紫峰大厦.png" },
].map((item) => ({
  ...item,
  image: originals[`../assets/archive/originals/${item.file}`],
  thumbnail: thumbnails[`../assets/archive/thumbnails/${item.id}.png`],
}));
