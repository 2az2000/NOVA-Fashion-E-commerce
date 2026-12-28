import type { CouponDtoInput, ReviewDtoInput } from "@/data/schemas/catalog-dto";

/**
 * SAMPLE reviews (prototype data, not real customers). `is_sample: true` is enforced by the
 * schema and the UI labels them "Sample reviews" (CLAUDE.md rule 8 — never fake claims).
 * Every product has at least three; best sellers have more. Titles and bodies are kept short
 * enough for one panel of a folded note (reviews.test.ts).
 */

interface Note {
  rating: ReviewDtoInput["rating"];
  on: string;
  title: ReviewDtoInput["title"];
  body: ReviewDtoInput["body"];
}

/** Turns one product's notes into API-shaped records; reviewers are lettered, never named; the UI adds "Sample reviewer". */
function notesFor(n: number, notes: Note[]): ReviewDtoInput[] {
  const code = `n${String(n).padStart(2, "0")}`;
  return notes.map((note, index) => ({
    id: `rev_${code}_${index + 1}`,
    product_id: `prd_${code}`,
    rating: note.rating,
    title: note.title,
    body: note.body,
    author: `${String.fromCharCode(65 + ((n * 5 + index) % 26))}.`,
    created_at: `${note.on}T10:00:00.000Z`,
    is_sample: true,
  }));
}

export const reviewRecords: ReviewDtoInput[] = [
  ...notesFor(1, [
    {
      rating: 5,
      on: "2026-10-02",
      title: { en: "Moves beautifully", fa: "زیبا حرکت می‌کند" },
      body: {
        en: "The skirt swings when you walk and the cotton feels substantial. Sized down one for a neater shoulder.",
        fa: "دامنش با هر قدم تاب می‌خورد و پنبه‌اش پرمایه است. برای سرشانه‌ی مرتب‌تر یک سایز کوچک‌تر گرفتم.",
      },
    },
    {
      rating: 4,
      on: "2026-10-11",
      title: { en: "Long, in a good way", fa: "بلند، به معنای خوبش" },
      body: {
        en: "Longer than expected on a shorter frame, but that is the point of it.",
        fa: "روی قد کوتاه بلندتر از انتظار است، اما اصل ماجرا همین است.",
      },
    },
    {
      rating: 5,
      on: "2026-11-06",
      title: { en: "The lining matters", fa: "آسترش مهم است" },
      body: {
        en: "The cupro lining slides over a thick knit without pulling. That alone won me over.",
        fa: "آستر کوپرو روی بافت ضخیم سُر می‌خورد و گیر نمی‌کند. همین دلم را برد.",
      },
    },
    {
      rating: 5,
      on: "2026-11-24",
      title: { en: "Room for a hoodie", fa: "جا برای یک هودی" },
      body: {
        en: "I wear it over a heavyweight hoodie and it still hangs in one clean line.",
        fa: "روی هودی ضخیم می‌پوشمش و باز هم صاف و یک‌دست می‌افتد.",
      },
    },
    {
      rating: 3,
      on: "2026-12-09",
      title: { en: "Creases on the train", fa: "در قطار چروک می‌شود" },
      body: {
        en: "A beautiful coat, but gabardine remembers every seat. Keep a steamer close.",
        fa: "پالتوی زیبایی است، ولی گاباردین هر صندلی را به یاد می‌سپارد. بخارشوی دم دست باشد.",
      },
    },
  ]),
  ...notesFor(2, [
    {
      rating: 5,
      on: "2026-11-03",
      title: { en: "The belt does the work", fa: "کمربندش کار را تمام می‌کند" },
      body: {
        en: "Tied at the back it is a loose coat, tied at the front it has a waist. Two coats in one.",
        fa: "از پشت که ببندی آزاد است، از جلو که ببندی کمر دارد. انگار دو پالتو داری.",
      },
    },
    {
      rating: 4,
      on: "2026-11-19",
      title: { en: "Good for in-between days", fa: "برای روزهای میان‌فصل" },
      body: {
        en: "Right for a cool morning. On a cold day you will want a knit underneath.",
        fa: "برای صبح خنک عالی است. روز سرد باید زیرش بافت بپوشی.",
      },
    },
    {
      rating: 4,
      on: "2026-12-07",
      title: { en: "Knee-length, as promised", fa: "واقعاً تا زانو" },
      body: {
        en: "It really does stop at the knee. True to size with a shirt under it.",
        fa: "واقعاً تا زانو است. با پیراهن زیرش، سایز همیشگی‌ام درست بود.",
      },
    },
  ]),
  ...notesFor(3, [
    {
      rating: 5,
      on: "2026-11-01",
      title: { en: "Pockets that hold things", fa: "جیب‌هایی که به کار می‌آیند" },
      body: {
        en: "Four real pockets. My phone, keys and a small book all fit without bulging.",
        fa: "چهار جیب واقعی. موبایل، کلید و یک کتاب کوچک جا می‌شود و باد نمی‌کند.",
      },
    },
    {
      rating: 4,
      on: "2026-11-15",
      title: { en: "Stiff for a week", fa: "یک هفته سفت است" },
      body: {
        en: "The denim fights back at first. By the second week it had my elbows in it.",
        fa: "جینش اول مقاومت می‌کند. هفته‌ی دوم دیگر فرم آرنج خودم را گرفته بود.",
      },
    },
    {
      rating: 5,
      on: "2026-12-02",
      title: { en: "Nice buttons", fa: "دکمه‌های خوب" },
      body: {
        en: "The corozo buttons feel warm and solid. A small thing I notice every day.",
        fa: "دکمه‌های کوروزو گرم و محکم‌اند. چیز کوچکی است که هر روز به چشمم می‌آید.",
      },
    },
    {
      rating: 4,
      on: "2026-12-16",
      title: { en: "Layers well", fa: "خوب لایه می‌شود" },
      body: {
        en: "Relaxed enough for a hoodie, neat enough on its own with a white tee.",
        fa: "آن‌قدر آزاد است که هودی زیرش برود و با تی‌شرت سفید هم مرتب است.",
      },
    },
  ]),
  ...notesFor(4, [
    {
      rating: 5,
      on: "2026-11-12",
      title: { en: "Warm without the weight", fa: "گرم، بی‌آنکه سنگین باشد" },
      body: {
        en: "I expected a heavy coat. It feels like nothing, and I was never cold.",
        fa: "منتظر چیزی سنگین بودم. وزنش حس نمی‌شود و اصلاً سردم نشد.",
      },
    },
    {
      rating: 4,
      on: "2026-11-27",
      title: { en: "Matte is the right call", fa: "مات بودنش درست است" },
      body: {
        en: "No shine and no swishing noise. It looks calmer than other puffers.",
        fa: "نه برق می‌زند و نه خش‌خش می‌کند. از بقیه‌ی پافرها آرام‌تر است.",
      },
    },
    {
      rating: 3,
      on: "2026-12-13",
      title: { en: "Size down if you are small", fa: "اگر ریزنقشید یک سایز کم کنید" },
      body: {
        en: "Very roomy. I kept it for layering, but one size down would have been neater.",
        fa: "خیلی جادار است. برای لایه‌پوشی نگهش داشتم، ولی یک سایز کمتر مرتب‌تر بود.",
      },
    },
  ]),
  ...notesFor(5, [
    {
      rating: 5,
      on: "2026-11-08",
      title: { en: "So clean at the front", fa: "جلوی کاملاً ساده" },
      body: {
        en: "Nothing extra on it. It makes jeans look like a decision.",
        fa: "هیچ چیز اضافه‌ای ندارد. با آن شلوار جین هم انتخابی فکرشده به نظر می‌رسد.",
      },
    },
    {
      rating: 4,
      on: "2026-11-22",
      title: { en: "Cream needs care", fa: "کرم مراقبت می‌خواهد" },
      body: {
        en: "The colour is lovely and shows everything. A clothes brush by the door helps.",
        fa: "رنگش دوست‌داشتنی است و همه‌چیز را نشان می‌دهد. یک برس کنار در کمک می‌کند.",
      },
    },
    {
      rating: 4,
      on: "2026-12-10",
      title: { en: "Mid-weight, truly", fa: "واقعاً نیمه‌ضخیم" },
      body: {
        en: "Good from autumn to a mild winter. The twill has a soft, dry touch.",
        fa: "از پاییز تا زمستان ملایم خوب است. توییلش نرم و خشک است.",
      },
    },
  ]),
  ...notesFor(6, [
    {
      rating: 5,
      on: "2026-11-10",
      title: { en: "Soft from the first hour", fa: "از همان ساعت اول نرم" },
      body: {
        en: "The double-faced wool drapes instead of standing. It feels like a blanket with a lapel.",
        fa: "پشم دورو به‌جای ایستادن می‌افتد. مثل پتویی است که یقه دارد.",
      },
    },
    {
      rating: 5,
      on: "2026-11-28",
      title: { en: "One button is enough", fa: "یک دکمه کافی است" },
      body: {
        en: "It closes in the right place and falls open nicely when I sit.",
        fa: "درست همان‌جا که باید بسته می‌شود و وقتی می‌نشینم خوب باز می‌ماند.",
      },
    },
    {
      rating: 4,
      on: "2026-12-14",
      title: { en: "No lining, so choose the knit", fa: "آستر ندارد، بافت را درست انتخاب کنید" },
      body: {
        en: "Lovely and light. A rough sweater catches a little, a smooth one does not.",
        fa: "سبک و دلنشین است. پلیور زبر کمی گیر می‌کند، پلیور لطیف نه.",
      },
    },
  ]),
  ...notesFor(7, [
    {
      rating: 5,
      on: "2026-09-28",
      title: { en: "Lovely washed colour", fa: "رنگ شسته‌ی دوست‌داشتنی" },
      body: {
        en: "Soft from the first wear. Wash cold and the colour keeps its depth.",
        fa: "از اولین بار نرم است. با آب سرد بشویید تا رنگش عمقش را حفظ کند.",
      },
    },
    {
      rating: 5,
      on: "2026-10-19",
      title: { en: "The sage is quieter in person", fa: "سبزش از نزدیک آرام‌تر است" },
      body: {
        en: "Closer to dried herbs than to mint. Exactly what I hoped for.",
        fa: "بیشتر به سبزی خشک می‌زند تا نعنایی. دقیقاً همان که می‌خواستم.",
      },
    },
    {
      rating: 4,
      on: "2026-11-09",
      title: { en: "Properly oversized", fa: "واقعاً اورسایز" },
      body: {
        en: "The shoulder drops a lot. My usual size, no need to go up.",
        fa: "سرشانه‌اش حسابی افتاده است. سایز همیشگی‌ام را گرفتم و لازم نبود بزرگ‌تر بگیرم.",
      },
    },
    {
      rating: 4,
      on: "2026-11-30",
      title: { en: "Slow to dry", fa: "دیر خشک می‌شود" },
      body: {
        en: "That thick loopback takes a full day to dry flat. Worth the wait.",
        fa: "این پارچه‌ی ضخیم خوابیده یک روز کامل طول می‌کشد تا خشک شود. ارزشش را دارد.",
      },
    },
    {
      rating: 5,
      on: "2026-12-15",
      title: { en: "My weekend uniform", fa: "لباس ثابت آخر هفته" },
      body: {
        en: "Bought blush, then went back for sage. That says enough.",
        fa: "اول صورتی را گرفتم و بعد برای سبزش برگشتم. همین کافی است.",
      },
    },
  ]),
  ...notesFor(8, [
    {
      rating: 5,
      on: "2026-11-05",
      title: { en: "The hood stands up", fa: "کلاهش می‌ایستد" },
      body: {
        en: "Two layers in the hood, so it keeps its shape instead of collapsing.",
        fa: "کلاهش دولایه است، برای همین فرمش را نگه می‌دارد و وا نمی‌رود.",
      },
    },
    {
      rating: 4,
      on: "2026-11-21",
      title: { en: "Heavy, as named", fa: "سنگین، همان‌طور که اسمش می‌گوید" },
      body: {
        en: "This is outerwear on most days. Too warm for a heated office.",
        fa: "بیشتر روزها جای کاپشن را می‌گیرد. برای دفتر گرم زیادی گرم است.",
      },
    },
    {
      rating: 4,
      on: "2026-12-11",
      title: { en: "White that is really white", fa: "سفیدِ واقعاً سفید" },
      body: {
        en: "Bright, not cream. Wash it with other whites and it stays that way.",
        fa: "سفید روشن است، نه کرم. با لباس‌های سفید بشویید تا همان‌طور بماند.",
      },
    },
  ]),
  ...notesFor(9, [
    {
      rating: 5,
      on: "2026-11-07",
      title: { en: "The grey I kept looking for", fa: "طوسی‌ای که دنبالش بودم" },
      body: {
        en: "A real flecked marl, not a flat grey. It goes with all my denim.",
        fa: "ملانژ واقعی و خال‌دار است، نه یک طوسی تخت. با همه‌ی جین‌هایم جور است.",
      },
    },
    {
      rating: 5,
      on: "2026-11-25",
      title: { en: "Soft inside", fa: "داخلش نرم است" },
      body: {
        en: "The fleece side is the best part. I wear it with nothing under it.",
        fa: "بهترین قسمتش طرف فلیسی آن است. بدون لباس زیر می‌پوشمش.",
      },
    },
    {
      rating: 3,
      on: "2026-12-12",
      title: { en: "A little lint at first", fa: "اولش کمی پرز می‌دهد" },
      body: {
        en: "The first two washes leave fluff on dark clothes. It stopped after that.",
        fa: "دو شست‌وشوی اول روی لباس تیره پرز می‌گذارد. بعد از آن تمام شد.",
      },
    },
  ]),
  ...notesFor(10, [
    {
      rating: 5,
      on: "2026-11-04",
      title: { en: "A neutral that is not boring", fa: "خنثایی که کسل‌کننده نیست" },
      body: {
        en: "Warm sand next to black trousers looks far more expensive than it should.",
        fa: "رنگ شنی گرمش کنار شلوار مشکی خیلی گران‌تر از انتظار به نظر می‌آید.",
      },
    },
    {
      rating: 4,
      on: "2026-11-20",
      title: { en: "Cuffs hold their shape", fa: "مچش وا نمی‌رود" },
      body: {
        en: "I push the sleeves up all day and the cuffs still spring back.",
        fa: "تمام روز آستینش را بالا می‌زنم و مچش هنوز به فرم برمی‌گردد.",
      },
    },
    {
      rating: 4,
      on: "2026-12-08",
      title: { en: "Wide, not long", fa: "پهن، نه بلند" },
      body: {
        en: "Generous across the body but it stops at the hip. Good proportion.",
        fa: "روی تنه جادار است ولی تا باسن می‌آید. تناسبش خوب است.",
      },
    },
  ]),
  ...notesFor(11, [
    {
      rating: 5,
      on: "2026-08-14",
      title: { en: "The right weight", fa: "وزن درست" },
      body: {
        en: "Not see-through, and the collar has stayed flat after a dozen washes.",
        fa: "بدن‌نما نیست و یقه‌اش بعد از ده‌ها بار شست‌وشو هنوز صاف مانده.",
      },
    },
    {
      rating: 5,
      on: "2026-09-20",
      title: { en: "Three in the drawer", fa: "سه‌تا در کشو" },
      body: {
        en: "I replaced every other white tee with this one. Fewer choices, better mornings.",
        fa: "همه‌ی تی‌شرت‌های سفیدم را با همین عوض کردم. انتخاب کمتر، صبح بهتر.",
      },
    },
    {
      rating: 4,
      on: "2026-10-30",
      title: { en: "Relaxed but tidy", fa: "آزاد ولی مرتب" },
      body: {
        en: "Boxy enough to wear loose, and it still tucks in without a lump.",
        fa: "آن‌قدر آزاد است که بیرون بیندازی و داخل شلوار هم جمع نمی‌شود.",
      },
    },
    {
      rating: 4,
      on: "2026-12-05",
      title: { en: "Shrinks a touch", fa: "کمی آب می‌رود" },
      body: {
        en: "Lost about a centimetre in length on the first wash, nothing since.",
        fa: "در شست‌وشوی اول حدود یک سانت کوتاه شد و بعد دیگر تغییر نکرد.",
      },
    },
  ]),
  ...notesFor(12, [
    {
      rating: 5,
      on: "2026-11-02",
      title: { en: "Still black", fa: "هنوز مشکی است" },
      body: {
        en: "Ten washes in and it has not turned grey. That is all I ask of a black tee.",
        fa: "ده بار شسته‌ام و خاکستری نشده. از تی‌شرت مشکی همین را می‌خواهم.",
      },
    },
    {
      rating: 5,
      on: "2026-11-18",
      title: { en: "Under everything", fa: "زیر همه‌چیز" },
      body: {
        en: "It disappears under a jacket and looks finished when the jacket comes off.",
        fa: "زیر کت دیده نمی‌شود و وقتی کت را درمی‌آوری هم کامل است.",
      },
    },
    {
      rating: 4,
      on: "2026-12-06",
      title: { en: "Good neck", fa: "یقه‌ی خوب" },
      body: {
        en: "The rib is narrow and firm. Slightly roomier than my other tees.",
        fa: "کشباف یقه باریک و محکم است. از تی‌شرت‌های دیگرم کمی آزادتر است.",
      },
    },
  ]),
  ...notesFor(13, [
    {
      rating: 4,
      on: "2026-11-11",
      title: { en: "Falls like a heavy curtain", fa: "مثل پرده‌ی سنگین می‌افتد" },
      body: {
        en: "The thick jersey keeps the box shape. It never clings.",
        fa: "پارچه‌ی ضخیمش فرم جعبه‌ای را نگه می‌دارد و به تن نمی‌چسبد.",
      },
    },
    {
      rating: 5,
      on: "2026-11-26",
      title: { en: "Sleeves to the elbow", fa: "آستین تا آرنج" },
      body: {
        en: "Exactly the length I wanted. Works with wide trousers too.",
        fa: "دقیقاً همان بلندی‌ای که می‌خواستم. با شلوار گشاد هم خوب است.",
      },
    },
    {
      rating: 3,
      on: "2026-12-17",
      title: { en: "Warm for summer", fa: "برای تابستان گرم است" },
      body: {
        en: "A great shape, but this weight belongs to spring and autumn.",
        fa: "فرمش عالی است، ولی این ضخامت مال بهار و پاییز است.",
      },
    },
  ]),
  ...notesFor(14, [
    {
      rating: 5,
      on: "2026-11-06",
      title: { en: "Rust, please", fa: "زنگاری لطفاً" },
      body: {
        en: "The rust has a chalky, sun-faded look that a normal dye never gives.",
        fa: "زنگاری‌اش حالت گچی و آفتاب‌خورده‌ای دارد که رنگ معمولی نمی‌دهد.",
      },
    },
    {
      rating: 4,
      on: "2026-11-23",
      title: { en: "It keeps changing", fa: "مدام تغییر می‌کند" },
      body: {
        en: "The seams get lighter first. Mine looks better now than in the first week.",
        fa: "اول درزها روشن‌تر می‌شوند. مال من الان از هفته‌ی اول قشنگ‌تر است.",
      },
    },
    {
      rating: 4,
      on: "2026-12-10",
      title: { en: "Wash it alone at first", fa: "بار اول جدا بشویید" },
      body: {
        en: "The forest one gave a little colour in the first wash. After that, no trouble.",
        fa: "سبز جنگلی در شست‌وشوی اول کمی رنگ داد. بعد از آن مشکلی نبود.",
      },
    },
  ]),
  ...notesFor(15, [
    {
      rating: 5,
      on: "2026-11-09",
      title: { en: "The pleat stays", fa: "پیلی‌اش می‌ماند" },
      body: {
        en: "One pleat, and it opens only when I sit. Very flattering line.",
        fa: "یک پیلی دارد که فقط موقع نشستن باز می‌شود. خط خیلی خوبی دارد.",
      },
    },
    {
      rating: 5,
      on: "2026-11-29",
      title: { en: "High rise done well", fa: "فاق بلندِ درست" },
      body: {
        en: "Sits at the waist without digging in. A tucked tee looks sharp with it.",
        fa: "روی کمر می‌نشیند و فشار نمی‌آورد. با تی‌شرت داخل شلوار خیلی مرتب است.",
      },
    },
    {
      rating: 4,
      on: "2026-12-13",
      title: { en: "Ivory, so careful with coffee", fa: "عاجی است، حواستان به قهوه" },
      body: {
        en: "Not see-through, which I worried about. Just keep it away from cups.",
        fa: "نگران بدن‌نما بودنش بودم که نیست. فقط از فنجان دور نگهش دارید.",
      },
    },
  ]),
  ...notesFor(16, [
    {
      rating: 5,
      on: "2026-11-05",
      title: { en: "Like wearing a breeze", fa: "مثل پوشیدن نسیم" },
      body: {
        en: "The fabric follows you half a step late. I walk more just to feel it.",
        fa: "پارچه‌اش نیم‌قدم عقب‌تر از آدم می‌آید. فقط برای حسش بیشتر راه می‌روم.",
      },
    },
    {
      rating: 4,
      on: "2026-11-17",
      title: { en: "Long on me", fa: "برای من بلند است" },
      body: {
        en: "I am not tall and needed a hem. With a thick sole it is perfect.",
        fa: "قدم بلند نیست و باید کوتاهش می‌کردم. با کفش کف‌ضخیم عالی است.",
      },
    },
    {
      rating: 4,
      on: "2026-12-04",
      title: { en: "Creases softly", fa: "چروکش هم نرم است" },
      body: {
        en: "It does crease, but softly, the way linen does. Suits it.",
        fa: "چروک می‌شود، ولی نرم و مثل لینن. به آن می‌آید.",
      },
    },
  ]),
  ...notesFor(17, [
    {
      rating: 4,
      on: "2026-09-03",
      title: { en: "Worth the break-in", fa: "ارزش جاافتادن را دارد" },
      body: {
        en: "Stiff at first, then perfect. Runs slightly long.",
        fa: "اول سفت است و بعد عالی. کمی بلندتر از معمول است.",
      },
    },
    {
      rating: 5,
      on: "2026-10-07",
      title: { en: "Proper denim", fa: "جین درست‌وحسابی" },
      body: {
        en: "No stretch, no tricks. After a month the knees are mine.",
        fa: "نه کشی دارد و نه ترفندی. بعد از یک ماه زانوهایش فرم خودم را گرفت.",
      },
    },
    {
      rating: 5,
      on: "2026-11-13",
      title: { en: "The straightest leg", fa: "صاف‌ترین پاچه" },
      body: {
        en: "Falls straight from the hip and sits well on a derby or a sneaker.",
        fa: "از باسن صاف پایین می‌آید و روی کفش رسمی و کتانی خوب می‌نشیند.",
      },
    },
    {
      rating: 3,
      on: "2026-12-03",
      title: { en: "Watch your light sofa", fa: "مراقب مبل روشن باشید" },
      body: {
        en: "The indigo rubs off for the first weeks. Lovely jean, dark hands.",
        fa: "نیلی‌اش هفته‌های اول رنگ پس می‌دهد. جین قشنگی است، با دست‌های آبی.",
      },
    },
  ]),
  ...notesFor(18, [
    {
      rating: 5,
      on: "2026-11-08",
      title: { en: "Already broken in", fa: "از قبل جاافتاده" },
      body: {
        en: "Feels like a jean I have owned for years. No stiff weeks at all.",
        fa: "انگار سال‌هاست مال من است. اصلاً دوره‌ی سفتی ندارد.",
      },
    },
    {
      rating: 4,
      on: "2026-11-24",
      title: { en: "Honest light wash", fa: "روشنِ صادقانه" },
      body: {
        en: "No fake whiskers or holes, just an even, pale blue.",
        fa: "نه خط و خش ساختگی دارد و نه پارگی؛ فقط یک آبی روشن یک‌دست.",
      },
    },
    {
      rating: 4,
      on: "2026-12-11",
      title: { en: "Full length", fa: "قد کامل" },
      body: {
        en: "I roll the hem once with sneakers. The leg stays straight either way.",
        fa: "با کتانی یک تا به پاچه می‌زنم. در هر دو حالت پاچه صاف می‌ماند.",
      },
    },
  ]),
  ...notesFor(19, [
    {
      rating: 4,
      on: "2026-11-14",
      title: { en: "Slim, not skinny", fa: "جمع، نه چسبان" },
      body: {
        en: "Close to the leg, and I can still climb stairs two at a time.",
        fa: "به پا نزدیک است و هنوز می‌توانم پله‌ها را دوتا یکی بالا بروم.",
      },
    },
    {
      rating: 5,
      on: "2026-11-30",
      title: { en: "The right bit of stretch", fa: "کشِ به‌اندازه" },
      body: {
        en: "It gives a little at the knee and does not bag by the evening.",
        fa: "سر زانو کمی کش می‌آید و تا عصر گشاد نمی‌شود.",
      },
    },
    {
      rating: 3,
      on: "2026-12-14",
      title: { en: "Between two sizes", fa: "بین دو سایز" },
      body: {
        en: "The waist was snug, one size up was loose. A belt solved it.",
        fa: "کمرش تنگ بود و یک سایز بزرگ‌تر گشاد. با کمربند حل شد.",
      },
    },
  ]),
  ...notesFor(20, [
    {
      rating: 5,
      on: "2026-11-07",
      title: { en: "Navy is the clever choice", fa: "سرمه‌ای انتخاب هوشمندانه‌ای است" },
      body: {
        en: "Reads black in the evening and blue in the sun. Goes with every suit.",
        fa: "شب مشکی به نظر می‌آید و در آفتاب آبی. با هر کت‌وشلواری می‌آید.",
      },
    },
    {
      rating: 4,
      on: "2026-11-26",
      title: { en: "Give the sole a week", fa: "به کفی چرمی یک هفته وقت بدهید" },
      body: {
        en: "The leather sole is slippery at first. Scuff it a little and it settles.",
        fa: "اولش لیز است. کمی که ساییده شود جا می‌افتد.",
      },
    },
    {
      rating: 4,
      on: "2026-12-12",
      title: { en: "Kind to a wide foot", fa: "با پای پهن مهربان است" },
      body: {
        en: "Open lacing makes room over the top. My usual EU size was right.",
        fa: "بند بازش روی پا جا باز می‌کند. سایز همیشگی‌ام درست بود.",
      },
    },
  ]),
  ...notesFor(21, [
    {
      rating: 5,
      on: "2026-11-03",
      title: { en: "The toe has depth", fa: "پنجه‌اش عمق دارد" },
      body: {
        en: "The burnishing goes from amber to almost brown. No photo shows it fully.",
        fa: "سایه‌روشن پنجه از کهربایی تا نزدیک قهوه‌ای می‌رود. هیچ عکسی کامل نشانش نمی‌دهد.",
      },
    },
    {
      rating: 5,
      on: "2026-11-20",
      title: { en: "A shoe to repair", fa: "کفشی که می‌شود تعمیرش کرد" },
      body: {
        en: "A welted sole means a cobbler can replace it. I plan to keep these.",
        fa: "کفِ دوخته‌شده‌اش را کفاش می‌تواند عوض کند. می‌خواهم سال‌ها نگهشان دارم.",
      },
    },
    {
      rating: 4,
      on: "2026-12-05",
      title: { en: "Snug across the top", fa: "روی پا جمع است" },
      body: {
        en: "Narrow for the first days, then the leather gave exactly enough.",
        fa: "روزهای اول تنگ بود، بعد چرمش درست به‌اندازه جا باز کرد.",
      },
    },
    {
      rating: 5,
      on: "2026-12-18",
      title: { en: "Compliments, twice a day", fa: "روزی دو بار تعریف" },
      body: {
        en: "People look at the shoes first. Then at me, which is fine.",
        fa: "اول به کفش نگاه می‌کنند، بعد به من؛ اشکالی هم ندارد.",
      },
    },
  ]),
  ...notesFor(22, [
    {
      rating: 5,
      on: "2026-11-10",
      title: { en: "Loafer with a backbone", fa: "لوفر باصلابت" },
      body: {
        en: "The lug sole makes it sturdy without turning it into a boot.",
        fa: "کف عاج‌دارش محکمش کرده، بی‌آنکه شبیه بوت شود.",
      },
    },
    {
      rating: 5,
      on: "2026-11-27",
      title: { en: "Rain is fine", fa: "با باران مشکلی ندارد" },
      body: {
        en: "Wore them on wet pavement and never slipped once.",
        fa: "در پیاده‌روی خیس پوشیدم و یک بار هم لیز نخوردم.",
      },
    },
    {
      rating: 3,
      on: "2026-12-15",
      title: { en: "Thick socks for a week", fa: "یک هفته جوراب ضخیم" },
      body: {
        en: "The heel rubbed until the leather softened. Now I forget I have them on.",
        fa: "تا چرمش نرم شود پاشنه‌ام را می‌زد. حالا یادم می‌رود پایم است.",
      },
    },
  ]),
  ...notesFor(23, [
    {
      rating: 5,
      on: "2026-11-12",
      title: { en: "A mirror with laces", fa: "آینه‌ی بنددار" },
      body: {
        en: "You can see the street lights in them. Not a quiet boot, and I love that.",
        fa: "چراغ‌های خیابان در آن پیداست. بوت آرامی نیست و همین را دوست دارم.",
      },
    },
    {
      rating: 4,
      on: "2026-11-28",
      title: { en: "Easier to clean than to photograph", fa: "تمیز کردنش از عکاسی‌اش راحت‌تر است" },
      body: {
        en: "One wipe and the shine is back. Fingerprints show, of course.",
        fa: "یک دستمال می‌کشی و برقش برمی‌گردد. البته جای انگشت می‌ماند.",
      },
    },
    {
      rating: 4,
      on: "2026-12-16",
      title: { en: "Lace them tight", fa: "بندش را محکم ببندید" },
      body: {
        en: "Good ankle hold once laced right up. A little heavy on a long day.",
        fa: "وقتی تا بالا بسته شود مچ را خوب نگه می‌دارد. در روز طولانی کمی سنگین است.",
      },
    },
  ]),
  ...notesFor(24, [
    {
      rating: 5,
      on: "2026-11-04",
      title: { en: "Stands on its own", fa: "خودش می‌ایستد" },
      body: {
        en: "The canvas is thick enough that the bag does not collapse on the floor.",
        fa: "کرباسش آن‌قدر ضخیم است که کیف روی زمین وا نمی‌رود.",
      },
    },
    {
      rating: 4,
      on: "2026-11-21",
      title: { en: "Groceries and a laptop", fa: "خرید روزانه و لپ‌تاپ" },
      body: {
        en: "It takes both. An inner pocket for keys would make it perfect.",
        fa: "هر دو را جا می‌دهد. یک جیب داخلی برای کلید می‌خواست تا کامل شود.",
      },
    },
    {
      rating: 4,
      on: "2026-12-09",
      title: { en: "Softer every month", fa: "هر ماه نرم‌تر" },
      body: {
        en: "The corners have relaxed and it looks better for it.",
        fa: "گوشه‌هایش نرم شده و این‌طور قشنگ‌تر هم هست.",
      },
    },
  ]),
  ...notesFor(25, [
    {
      rating: 5,
      on: "2026-11-06",
      title: { en: "Watch it darken", fa: "تیره شدنش را تماشا کنید" },
      body: {
        en: "The leather has gone from honey to chestnut where my hand rests.",
        fa: "چرم همان‌جا که دستم می‌ماند از عسلی به بلوطی رسیده است.",
      },
    },
    {
      rating: 4,
      on: "2026-11-25",
      title: { en: "The buckles are honest", fa: "سگک‌هایش واقعی‌اند" },
      body: {
        en: "You do have to open them each time. I stopped minding after a week.",
        fa: "هر بار باید بازشان کرد. بعد از یک هفته دیگر برایم مهم نبود.",
      },
    },
    {
      rating: 4,
      on: "2026-12-13",
      title: { en: "Smells like a workshop", fa: "بوی کارگاه می‌دهد" },
      body: {
        en: "Rich leather smell for the first weeks. Room for a book and a notebook.",
        fa: "هفته‌های اول بوی چرم خوبی دارد. یک کتاب و یک دفتر جا می‌شود.",
      },
    },
  ]),
  ...notesFor(26, [
    {
      rating: 5,
      on: "2026-11-02",
      title: { en: "Small bag, big presence", fa: "کیف کوچک، حضور بزرگ" },
      body: {
        en: "I carry it by the handle and the whole outfit stands straighter.",
        fa: "از دسته می‌گیرمش و کل لباسم مرتب‌تر دیده می‌شود.",
      },
    },
    {
      rating: 5,
      on: "2026-11-16",
      title: { en: "Grain hides everything", fa: "بافتش همه‌چیز را می‌پوشاند" },
      body: {
        en: "Weeks of keys and desks, and there is not one visible scratch.",
        fa: "هفته‌ها کنار کلید و روی میز بوده و یک خش هم پیدا نیست.",
      },
    },
    {
      rating: 4,
      on: "2026-12-01",
      title: { en: "Went with sage", fa: "سبزش را گرفتم" },
      body: {
        en: "I thought a coloured bag would be hard to match. It turned out to be neutral.",
        fa: "فکر می‌کردم ست کردن کیف رنگی سخت باشد. معلوم شد با همه‌چیز می‌آید.",
      },
    },
    {
      rating: 4,
      on: "2026-12-17",
      title: { en: "Pack light", fa: "سبک بردارید" },
      body: {
        en: "Phone, wallet, keys, a small case. It will not take a tablet.",
        fa: "موبایل، کیف پول، کلید و یک جعبه‌ی کوچک. تبلت جا نمی‌شود.",
      },
    },
  ]),
  ...notesFor(27, [
    {
      rating: 5,
      on: "2026-11-11",
      title: { en: "Heavier than plastic", fa: "سنگین‌تر از پلاستیک" },
      body: {
        en: "You feel the acetate at once. The hinges close with a soft click.",
        fa: "جنس استات را همان اول حس می‌کنی. لولاها با صدایی نرم بسته می‌شوند.",
      },
    },
    {
      rating: 4,
      on: "2026-11-29",
      title: { en: "A gentle cat-eye", fa: "گربه‌ایِ ملایم" },
      body: {
        en: "The corners lift just enough. Tortoise is easier to wear than I thought.",
        fa: "گوشه‌ها به‌اندازه بالا رفته‌اند. لاک‌پشتی‌اش راحت‌تر از تصورم است.",
      },
    },
    {
      rating: 3,
      on: "2026-12-14",
      title: { en: "Wide on a small face", fa: "برای صورت کوچک پهن است" },
      body: {
        en: "They slid until an optician adjusted the arms. Fine since then.",
        fa: "تا عینک‌ساز دسته‌هایش را تنظیم کند سُر می‌خورد. بعد خوب شد.",
      },
    },
  ]),
  ...notesFor(28, [
    {
      rating: 5,
      on: "2026-11-09",
      title: { en: "Thick, plain, right", fa: "ضخیم، ساده، درست" },
      body: {
        en: "No logo and no stitching to fray. It will outlast my trousers.",
        fa: "نه نشانی دارد و نه دوختی که نخ‌کش شود. از شلوارهایم بیشتر عمر می‌کند.",
      },
    },
    {
      rating: 4,
      on: "2026-11-23",
      title: { en: "The brass is ageing", fa: "برنجش دارد کهنه می‌شود" },
      body: {
        en: "The buckle has lost its shine and looks better matte.",
        fa: "سگکش از برق افتاده و مات‌تر قشنگ‌تر است.",
      },
    },
    {
      rating: 4,
      on: "2026-12-08",
      title: { en: "Stiff to begin with", fa: "اولش سفت است" },
      body: {
        en: "It took a week to curve. Now it has a shape that is only mine.",
        fa: "یک هفته طول کشید تا انحنا بگیرد. حالا فرمی دارد که فقط مال من است.",
      },
    },
  ]),
  ...notesFor(29, [
    {
      rating: 4,
      on: "2026-11-15",
      title: { en: "It lives inside my tote", fa: "داخل کیفم زندگی می‌کند" },
      body: {
        en: "Chargers, lip balm, coins. Finally I can find things.",
        fa: "شارژر، بالم لب، سکه. بالاخره چیزها را پیدا می‌کنم.",
      },
    },
    {
      rating: 5,
      on: "2026-11-30",
      title: { en: "Simple and soft", fa: "ساده و نرم" },
      body: {
        en: "Washed cotton, one cord, nothing to break. A good small gift.",
        fa: "پنبه‌ی شسته، یک بند، بدون چیزی که خراب شود. هدیه‌ی کوچک خوبی است.",
      },
    },
    {
      rating: 3,
      on: "2026-12-15",
      title: { en: "Smaller than I pictured", fa: "کوچک‌تر از تصورم" },
      body: {
        en: "Check the size before you buy. It holds little things, not a book.",
        fa: "قبل از خرید اندازه‌اش را ببینید. برای چیزهای کوچک است، نه کتاب.",
      },
    },
  ]),
  ...notesFor(30, [
    {
      rating: 5,
      on: "2026-11-13",
      title: { en: "Like holding a pillow", fa: "مثل گرفتن یک بالش" },
      body: {
        en: "The quilting is soft and full. I keep pressing it without thinking.",
        fa: "لایه‌دوزی‌اش نرم و پُر است. بی‌اختیار مدام فشارش می‌دهم.",
      },
    },
    {
      rating: 4,
      on: "2026-11-28",
      title: { en: "An evening is all it needs", fa: "برای یک شب کافی است" },
      body: {
        en: "Phone, cards, keys. It keeps its shape when it is full.",
        fa: "موبایل، کارت، کلید. پر هم که باشد فرمش را نگه می‌دارد.",
      },
    },
    {
      rating: 4,
      on: "2026-12-12",
      title: { en: "Treat it gently", fa: "ملایم رفتار کنید" },
      body: {
        en: "Lambskin marks if you are careless. Mine has a pouch of its own now.",
        fa: "چرم بره با بی‌احتیاطی جا می‌اندازد. مال من حالا کیسه‌ی خودش را دارد.",
      },
    },
  ]),
  ...notesFor(31, [
    {
      rating: 5,
      on: "2026-11-05",
      title: { en: "White and nothing else", fa: "سفید و دیگر هیچ" },
      body: {
        en: "No logo, no coloured heel. It goes under a coat as well as under jeans.",
        fa: "نه نشانی، نه پاشنه‌ی رنگی. با پالتو همان‌قدر خوب است که با جین.",
      },
    },
    {
      rating: 4,
      on: "2026-11-22",
      title: { en: "Soft from day one", fa: "از روز اول نرم" },
      body: {
        en: "The nappa needed no breaking in. I walked home in them.",
        fa: "چرم ناپا جاافتادن نمی‌خواست. با همان به خانه برگشتم.",
      },
    },
    {
      rating: 4,
      on: "2026-12-07",
      title: { en: "Clean the edge", fa: "لبه‌اش را تمیز کنید" },
      body: {
        en: "The rubber side picks up marks first. A damp cloth brings it back.",
        fa: "اول لبه‌ی لاستیکی کثیف می‌شود. با دستمال نم‌دار برمی‌گردد.",
      },
    },
    {
      rating: 3,
      on: "2026-12-18",
      title: { en: "Flat inside", fa: "کفی‌اش صاف است" },
      body: {
        en: "Comfortable for a day in town. I added an insole for longer walks.",
        fa: "برای یک روز در شهر راحت است. برای پیاده‌روی طولانی کفی اضافه کردم.",
      },
    },
  ]),
  ...notesFor(32, [
    {
      rating: 5,
      on: "2026-11-08",
      title: { en: "Dries on the balcony in an hour", fa: "یک‌ساعته روی بالکن خشک می‌شود" },
      body: {
        en: "I wash it in the evening and wear it again in the morning.",
        fa: "شب می‌شویم و صبح دوباره می‌پوشم.",
      },
    },
    {
      rating: 4,
      on: "2026-11-26",
      title: { en: "Good hem", fa: "لبه‌ی خوش‌فرم" },
      body: {
        en: "The stepped hem looks right untucked. I never think about tucking it in.",
        fa: "لبه‌ی پله‌ای‌اش بیرون از شلوار قشنگ است. اصلاً به داخل گذاشتنش فکر نمی‌کنم.",
      },
    },
    {
      rating: 4,
      on: "2026-12-10",
      title: { en: "Creased is the look", fa: "چروکش بخشی از ظاهرش است" },
      body: {
        en: "If you iron everything, this is not your shirt. I love it as it is.",
        fa: "اگر همه‌چیز را اتو می‌کنید، این پیراهن شما نیست. من همین‌طور دوستش دارم.",
      },
    },
  ]),
  ...notesFor(33, [
    {
      rating: 5,
      on: "2026-11-07",
      title: { en: "Shirt or jacket, both", fa: "پیراهن یا کت، هر دو" },
      body: {
        en: "Closed for lunch, open over a tee by the evening.",
        fa: "ظهر دکمه‌بسته، عصر باز روی تی‌شرت.",
      },
    },
    {
      rating: 4,
      on: "2026-11-25",
      title: { en: "The colour of dry grass", fa: "رنگ علف خشک" },
      body: {
        en: "Undyed flax has small flecks in it. Close up it is beautiful.",
        fa: "لینن رنگ‌نشده ذره‌های ریزی دارد. از نزدیک زیباست.",
      },
    },
    {
      rating: 4,
      on: "2026-12-11",
      title: { en: "The collar sits flat", fa: "یقه‌اش صاف می‌ماند" },
      body: {
        en: "A band collar that does not choke. Relaxed through the arms.",
        fa: "یقه‌ی ایستاده‌ای که خفه نمی‌کند. آستینش هم آزاد است.",
      },
    },
  ]),
  ...notesFor(34, [
    {
      rating: 5,
      on: "2026-11-10",
      title: { en: "The piece that finishes it", fa: "تکه‌ای که کامل می‌کند" },
      body: {
        en: "A white tee and this vest, and I look as if I tried.",
        fa: "یک تی‌شرت سفید و این جلیقه، و انگار کلی وقت گذاشته‌ام.",
      },
    },
    {
      rating: 4,
      on: "2026-11-27",
      title: { en: "Lovely curve at the hem", fa: "انحنای قشنگ پایین" },
      body: {
        en: "It sits just over the waistband. Also good closed, with nothing under.",
        fa: "درست روی کمر می‌نشیند. دکمه‌بسته و بدون چیزی زیرش هم خوب است.",
      },
    },
    {
      rating: 3,
      on: "2026-12-13",
      title: { en: "Armholes run deep", fa: "حلقه‌ی آستینش گود است" },
      body: {
        en: "Relaxed is the word. For a close fit I would go one size down.",
        fa: "واقعاً آزاد است. اگر جمع‌تر می‌خواهید یک سایز کوچک‌تر بگیرید.",
      },
    },
  ]),
  ...notesFor(35, [
    {
      rating: 5,
      on: "2026-11-03",
      title: { en: "The holiday shirt", fa: "پیراهن سفر" },
      body: {
        en: "It came out of a full suitcase looking fine. Linen forgives.",
        fa: "از چمدان پر درآمد و باز هم خوب بود. لینن می‌بخشد.",
      },
    },
    {
      rating: 4,
      on: "2026-11-19",
      title: { en: "The neck opens just enough", fa: "یقه‌اش به‌اندازه باز است" },
      body: {
        en: "A split neck instead of buttons. Easy to pull on, still neat.",
        fa: "به‌جای دکمه چاک دارد. راحت پوشیده می‌شود و مرتب است.",
      },
    },
    {
      rating: 4,
      on: "2026-12-06",
      title: { en: "White, lightly sheer", fa: "سفید و کمی نازک" },
      body: {
        en: "In strong sun it is slightly see-through. I wear a light vest under it.",
        fa: "زیر آفتاب تند کمی بدن‌نماست. زیرش یک رکابی روشن می‌پوشم.",
      },
    },
  ]),
];

/** Mock coupons (docs/DATA_MODEL.md §3). EXPIRED5 exists to exercise the inactive path. */
export const couponRecords: CouponDtoInput[] = [
  { code: "NOVA10", kind: "percent", value: 10, active: true },
  {
    code: "AUTUMN25",
    kind: "fixed",
    value: 2500,
    min_subtotal: { amount_minor: 25000, currency: "USD" },
    active: true,
  },
  { code: "EXPIRED5", kind: "percent", value: 5, active: false },
];
