/* بيانات المنتجات. الملف ده بيوصل لمتصفح العميلة:
   ممنوع يتكتب هنا سعر التكلفة أو أي رقم داخلي. */
/* كل قسم تحت مجموعة. photo هو كود المنتج واللون اللي صورته بتمثل القسم */
window.GROUPS = [
  { name: "للنوم والراحة", cats: ["button", "set", "gown"] },
  { name: "للصلاة والضيوف", cats: ["isdal", "abaya"] },
  { name: "للشتا", cats: ["warm"] },
];
window.CATEGORIES = [
  { id: "button", name: "بيجامات زراير", photo: "bt1-sage" },
  { id: "set",    name: "أطقم بيت",      photo: "st1-lilac" },
  { id: "gown",   name: "قمصان بيت",     photo: "gw1-white" },
  { id: "isdal",  name: "إسدالات",       photo: "is1-rose" },
  { id: "abaya",  name: "عبايات بيت",    photo: "ab1-burgundy" },
  { id: "warm",   name: "دفايات وأرواب", photo: "wm1-beige" },
];

window.COLORS = {
  rose:     { name: "وردي",      hex: "#D3999B" },
  burgundy: { name: "نبيتي",     hex: "#741F31" },
  sage:     { name: "أخضر هادي", hex: "#93A98F" },
  navy:     { name: "كحلي",      hex: "#26325A" },
  beige:    { name: "بيج",       hex: "#CDB595" },
  grey:     { name: "رمادي",     hex: "#ABABAD" },
  black:    { name: "أسود",      hex: "#262526" },
  lilac:    { name: "ليلاكي",    hex: "#B9A6C6" },
  sky:      { name: "سماوي",     hex: "#A3BDDA" },
  white:    { name: "أوف وايت",  hex: "#F1EADC" },
};

(function () {
  const W = ["M", "L", "XL", "XXL"], WX = ["L", "XL", "XXL", "3XL"], ONE = ["مقاس واحد"];
  /* p(كود، اسم، قسم، براند، سعر، سعر قبل الخصم، ألوان، مقاسات، خامة، وصف، {لون|مقاس: كمية})
     أي مقاس مش مذكور في الآخر كميته 5.
     الصور: img/p/كود-لون.webp بعرض 900، ونسخة صغيرة img/p/كود-لون-s.webp بعرض 450 */
  const p = (id, name, cat, brand, price, old, colors, sizes, fabric, desc, only = {}) => {
    const stock = {};
    colors.forEach(c => { stock[c] = {}; sizes.forEach(s => stock[c][s] = only[c + "|" + s] ?? 5); });
    return { id, name, cat, brand, price, old, colors, sizes, fabric, desc, stock };
  };
  // الأسماء والبراندات والأسعار والصور كلها تجريبية
  window.PRODUCTS = [
    p("bt1", "بيجامة ستان بزراير", "button", "براند أ", 650, 780, ["rose", "burgundy", "navy", "sage"], W, "ستان", "قميص بياقة وزراير وبنطلون واسع، بحرف رفيع كريمي.", { "rose|M": 0, "burgundy|XXL": 1 }),
    p("is1", "إسدال صلاة سادة", "isdal", "براند ب", 520, 0, ["sage", "rose", "navy", "black"], ONE, "كريب", "إسدال قطعتين، خمار طويل بكم وجيبة واسعة."),
    p("gw1", "قميص بيت مورد", "gown", "براند ج", 390, 450, ["lilac", "rose", "sky", "white"], W, "قطن", "قميص طويل بنقشة ورد صغيرة وكم قصير وكرنيش من تحت."),
    p("wm1", "روب فرو بحزام", "warm", "براند أ", 890, 990, ["beige", "rose", "grey", "burgundy"], W, "فرو صناعي", "روب طويل بياقة شال وجيوب كبيرة وحزام.", { "beige|M": 2 }),
    p("ab1", "عباية بيت مطرزة", "abaya", "براند ج", 590, 0, ["burgundy", "navy", "sage", "beige"], WX, "قطن", "عباية واسعة بتطريز هادي على الصدر وكم طويل.", { "navy|3XL": 0 }),
    p("st1", "طقم تيشيرت وبنطلون سادة", "set", "براند أ", 450, 0, ["sage", "lilac", "black", "beige"], W, "قطن جيرسيه", "تيشيرت واسع وبنطلون مستقيم من نفس اللون."),
    p("bt2", "بيجامة قطن مقلمة", "button", "براند ب", 560, 0, ["sky", "rose"], WX, "قطن", "قميص مقلم بزراير وجيب صدر وبنطلون طويل."),
    p("is2", "إسدال مورد", "isdal", "براند ج", 580, 650, ["rose", "beige"], ONE, "قطن", "إسدال قطعتين بنقشة ورد صغيرة وقماش خفيف."),
    p("st2", "طقم بيت مورد", "set", "براند د", 490, 0, ["beige", "sky"], W, "فيسكوز", "بلوزة بكم قصير وبنطلون واسع بنقشة ورد هادية.", { "sky|L": 1 }),
    p("gw2", "قميص بيت سادة بكرنيش", "gown", "براند ب", 420, 0, ["white", "navy"], WX, "فيسكوز", "قميص طويل سادة بكم طويل وكرنيش واسع من تحت."),
    p("ab2", "عباية بيت مقلمة", "abaya", "براند ب", 480, 0, ["navy", "grey"], WX, "قطن", "عباية بخطوط طولية وقصة مريحة للحركة."),
    p("wm2", "بيجامة شتوي فليس", "warm", "براند د", 720, 0, ["grey", "burgundy"], W, "فليس", "بلوزة بكم طويل وبنطلون بأسورة، من فليس ناعم ودافي.", { "grey|XXL": 0 }),
  ];
})();
