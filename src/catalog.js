export const catalog = [
  {
    id: "brick",
    category: "Кладка и фасад",
    products: [
      { name: "Кирпич", kind: "Лицевой, строительный, силикатный, огнеупорный", ref: "index.php?option=com_jshopping&controller=category&task=view&category_id=13&Itemid=111" },
      { name: "Материалы для кладки", kind: "Растворы, клеи и защита кирпича", ref: "index.php?option=com_jshopping&controller=category&task=view&category_id=18&Itemid=111" },
      { name: "Цемент", kind: "Для кладочных и строительных работ", ref: "index.php?option=com_jshopping&controller=category&task=view&category_id=20&Itemid=111" },
      { name: "Сухие смеси", kind: "Смеси для частных и профессиональных объектов", ref: "index.php?option=com_jshopping&view=category&layout=category&task=view&category_id=49&Itemid=222" },
      { name: "Жаростойкие смеси", kind: "Материалы «ТЕРРАКОТ»", ref: "index.php?option=com_jshopping&controller=category&task=view&category_id=52&Itemid=111" },
    ],
  },
  {
    id: "blocks",
    category: "Блоки и изделия",
    products: [
      { name: "Газобетон", kind: "Газобетонные и газосиликатные блоки", ref: "index.php?option=com_jshopping&controller=category&task=view&category_id=10&Itemid=111" },
      { name: "Французский камень", kind: "Шлакоблок и бетонные изделия", ref: "index.php?option=com_jshopping&controller=category&task=view&category_id=21&Itemid=111" },
      { name: "Искусственный камень", kind: "Коллекции «Интеркам»", ref: "index.php?option=com_jshopping&controller=category&task=view&category_id=19&Itemid=111" },
      { name: "Тротуарная плитка", kind: "Для двора, дорожек и площадок", ref: "index.php?option=com_jshopping&controller=category&task=view&category_id=24&Itemid=111" },
    ],
  },
  {
    id: "wood",
    category: "Материалы для завершения",
    products: [
      { name: "Пиломатериалы", kind: "Для кровли, перекрытий и отделки", ref: "index.php?option=com_jshopping&controller=category&task=view&category_id=28&Itemid=111" },
      { name: "Печное литьё", kind: "Элементы для печей и каминов", ref: "index.php?option=com_jshopping&view=category&layout=category&task=view&category_id=59&Itemid=228" },
    ],
  },
];

export const productsFlat = catalog.flatMap((group) => group.products);
