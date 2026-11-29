const groups = {
    breakfast: [
        ["Signature Breakfast", [
            { title: "Egg Benedict", description: "Two thick slices of toasted brioche, aloo ko achar (spiced potato salad), your choice of meat, two poached eggs and house hollandaise with timur, turmeric and garam masala. Protein options: Smoked salmon $6 / Bacon $6 / Spinach $4.", price: 21.00, best: 1 },
            { title: "Avocado Tartine", description: "Smashed avocado, organic cherry tomatoes, feta, mint yoghurt, cucumber salad, poached eggs and microgreens on toasted sourdough.", price: 23.00 },
            { title: "Everest Portobello Breakfast", description: "Artisan sourdough with house tomato chutney, two portobello mushrooms stuffed with paneer and melted mozzarella.", price: 24.00 },
            { title: "Coastal Chilli Crab Scramble", description: "Toasted sourdough with chilli garlic crab scramble, sautéed mushrooms, crispy fried kale and truffle oil.", price: 26.00 },
            { title: "Everest Breakfast Omelette", description: "Free-range egg omelette with ham, melted cheese, mushrooms and leek, finished with fresh herbs. Served with sourdough and Nepalese chilli oil.", price: 22.00 },
            { title: "Everest Big Brekky", description: "A mighty breakfast with a Nepali kick. Two eggs on buttered sourdough with smoky bacon, pork sausage, garlic mushrooms, grilled tomato, crispy cumin potatoes (aloo jeera) and roasted tomato achar.", price: 32.00, best: 1 }
        ]],
        ["Bakery & Classics", [
            { title: "Croissant", description: "Freshly baked, flaky French-style croissant.", price: 6.00 },
            { title: "Buttermilk & Seasonal Fruit Muffins", description: "Freshly baked buttermilk muffins served with seasonal fruit.", price: 6.00 },
            { title: "Banana Slice", description: "Fresh banana bread, sliced and ready to enjoy.", price: 6.00 },
            { title: "Eggs on Roll", description: "Smoky bacon, free-range egg, melted cheddar and house-made relish on toasted brioche.", price: 12.00 },
            { title: "Artisan Toast", description: "Two slices of sourdough, multigrain or gluten-free toast with preserves and cultured butter.", price: 10.00 }
        ]],
        ["Add Ons", [
            { title: "Bacon", description: "Add-on.", price: 5.00 },
            { title: "Pork Sausage", description: "Add-on.", price: 5.00 },
            { title: "Marinated Mushroom", description: "Add-on.", price: 5.00 },
            { title: "Avocado Smash", description: "Add-on.", price: 5.00 },
            { title: "Spinach", description: "Add-on.", price: 4.00 },
            { title: "Grilled Chicken", description: "Add-on.", price: 6.00 },
            { title: "Smoked Salmon", description: "Add-on.", price: 6.00 },
            { title: "Gluten-Free Bread", description: "Add-on.", price: 3.00 }
        ]],
        ["Sandwiches, Melts & Wraps", [
            { title: "Po' Boy Sandwich", description: "Toasted brioche with slow-cooked lamb ragu, fried egg, fresh kale or wild rocket, pickles and provolone.", price: 19.00 },
            { title: "Chicken Caesar Wrap", description: "Grilled chicken, crispy bacon, cos lettuce, Caesar dressing and parmesan in a tortilla wrap.", price: 16.00 },
            { title: "Mushroom & Halloumi Wrap", description: "Grilled mushrooms and golden halloumi or paneer with fresh greens and house sauce in a warm wrap.", price: 20.00 },
            { title: "Toasted Croissant", description: "Choice of Ham & Cheese or Tomato & Cheese.", price: 12.00 },
            { title: "BLT", description: "Streaky bacon, crisp lettuce and sliced tomato on toasted sourdough.", price: 15.00 },
            { title: "The Roma Sandwich", description: "Grilled chicken, provolone, sundried tomatoes, crisp lettuce and mayo on toasted sourdough.", price: 18.00 },
            { title: "Garlic Mushroom Melt", description: "Garlic-butter mushrooms, melted provolone, leek, seasonal greens and house aioli on toasted sourdough.", price: 18.00 },
            { title: "Chicken Schnitzel Sandwich", description: "Golden chicken schnitzel with fresh herb slaw and seasoned house mayonnaise.", price: 15.00 }
        ]],
        ["Sweet & Artisan Favourites", [
            { title: "Brioche French Toast", description: "Brioche soaked in vanilla egg custard, with seasonal fruit, mascarpone cream, icing sugar and edible flowers.", price: 22.00 },
            { title: "Granola Bowl", description: "House granola with creamy yoghurt, sweet syrup, edible flowers and seasonal fruit.", price: 20.00 }
        ]],
        ["Little Explorers (Kids)", [
            { title: "Kids' Pancakes", description: "Fluffy mini pancakes served with maple syrup or sweet topping.", price: 12.00 },
            { title: "Kids' Sourdough Toast", description: "Toasted artisan sourdough with butter or a spread of choice.", price: 6.00 }
        ]]
    ],
    lunch_dinner: [
        ["Entrées", [
            { title: "Fresh South Australian Oysters (6 pcs)", description: "Always sourced from South Australia. Served chilled with house cocktail sauce and fresh lemon.", price: 21.00, best: 1 },
            { title: "Himalayan Momo (6 pcs)", description: "Traditional handmade Nepali dumplings, steamed and served with house momo chutney. Pork / Chicken / Buffalo / Veg.", price: 18.00 },
            { title: "Salt & Pepper Squid", description: "Crispy squid tossed with salt, pepper and spring onion, served on a fresh salsa base.", price: 19.00 },
            { title: "Crayfish Chaat Cups", description: "WA crayfish, chaat masala and herbs, topped with a rich mornay sauce and melted mozzarella, served in crisp pastry cups.", price: 30.00 },
            { title: "Crispy Chicken Wings", description: "Twice-cooked wings tossed in a chilli-garlic house spice sauce.", price: 16.00 },
            { title: "Beef Chilli", description: "Stir-fried beef with garlic, onion, capsicum and house tomato chilli sauce.", price: 18.00 },
            { title: "Cholla Crostini", description: "Nepalese-style spiced grilled beef, served on garlic sourdough crostini with cholla relish, onion and fresh coriander.", price: 18.00 }
        ]],
        ["Coastal Seafood", [
            { title: "Whole WA Crayfish", description: "Oven-roasted whole WA crayfish, brushed with garlic herb butter, served with chips, seasonal salad and fresh lemon.", price: 85.00 },
            { title: "Pan-Seared Salmon", description: "Crispy skin salmon, served with grilled broccoli, lemon caper sauce and cherry tomatoes, garnished with micro herbs.", price: 31.00 },
            { title: "Everest Meets the Ocean", description: "Roasted half fish fillet (Pink Snapper) with Nepalese-spiced potatoes and cherry tomatoes, finished with lemon-caper butter and micro herbs.", price: 38.00 }
        ]],
        ["Fresh Salads & Bowls", [
            { title: "Caesar Salad", description: "Cos lettuce, crispy bacon, croutons, parmesan and classic Caesar dressing.", price: 20.00 },
            { title: "Everest Asian Poke Bowl", description: "Sushi-vinegar brown rice, edamame, pickled carrot, yellow daikon, wakame seaweed, red & white cabbage, cucumber, radish, avocado and roasted sesame dressing.", price: 25.00 },
            { title: "Add Your Choice of Protein", description: "Add your choice of protein to any salad or bowl. Smoked Salmon / Grilled Chicken / Crispy Halloumi.", price: 6.00 }
        ]],
        ["Himalayan Specialties", [
            { title: "Everest Thali", description: "Basmati rice, chicken curry, vegetable curry, sautéed greens, sliced cucumber and carrot, papadum, pickle and chutney.", price: 32.00, best: 1 },
            { title: "Himalayan Jhol Momo", description: "Steamed dumplings (10 pcs) in a fragrant Nepali-style tomato-sesame broth, garnished with fresh coriander. Pork / Chicken / Buffalo / Veg.", price: 28.00, best: 1 },
            { title: "Beef Chow Mein", description: "Wok-tossed Hokkien noodles with tender beef, seasonal vegetables, onion and house Nepalese spices, finished with soy sauce and fresh coriander.", price: 28.00 }
        ]],
        ["Pasta", [
            { title: "Crayfish Linguine", description: "Linguine tossed with WA crayfish, confit cherry tomatoes, chilli and garlic, finished with white wine, fresh herbs and a touch of lemon butter, garnished with micro herbs.", price: 45.00 },
            { title: "Lamb Ragu Pappardelle", description: "Slow-cooked lamb ragu, wide pappardelle, parmesan and fresh herbs, finished with micro herbs.", price: 31.00 },
            { title: "Pistachio Pesto Linguine", description: "Linguine coated in a creamy roasted pistachio pesto, sundried tomatoes, parmesan and crushed pistachios, finished with micro herbs.", price: 32.00 }
        ]],
        ["Meats & Charcoal Grill", [
            { title: "Scotch Fillet (300 g)", description: "Grain-fed scotch fillet, grilled to your liking, served with creamy mashed potato, chargrilled broccoli and a house-made jus, garnished with micro herbs.", price: 37.00 },
            { title: "Sekuwa Lamb Chops", description: "Grilled lamb chops marinated in traditional Nepali spices, chargrilled for a smoky finish, served with creamy mashed potato, roasted broccoli and house jus, garnished with fresh coriander.", price: 38.00 },
            { title: "Cholla Butter Rump Steak (300 g)", description: "Rump steak with Nepalese cholla butter, served with creamy mashed potato, grilled broccoli and a house-made jus, garnished with fresh coriander.", price: 38.00 },
            { title: "Add Garlic Prawns to Any Steak", description: "Add garlic prawns to any steak.", price: 8.00 }
        ]],
        ["Burgers & Sandwiches", [
            { title: "Steak Sanga Burger", description: "Grilled beef, cheese, lettuce, tomato, pickled red onion and house aioli, served with chips.", price: 20.00 },
            { title: "Crispy Halloumi Burger", description: "Crispy halloumi, lettuce, tomato, pickled red onion and house aioli, served with chips.", price: 20.00 },
            { title: "Timur Smash Burger", description: "Double smashed beef, crispy bacon, cheese, pickled red onion and house aioli, served with chips.", price: 38.00 }
        ]],
        ["Desserts", [
            { title: "Gulab Jamun", description: "Warm milk dumplings in cardamom syrup, with vanilla ice cream and crushed pistachios.", price: 15.00 },
            { title: "Kheer Brûlée", description: "Creamy rice pudding with a caramelised brûlée top, infused with cardamom and saffron.", price: 15.00 },
            { title: "Chiya Cheesecake", description: "Creamy baked cheesecake with Himalayan tea (chiya) infusion and seasonal compote.", price: 15.00 }
        ]],
        ["Kids' Menu", [
            { title: "Kids' Burger", description: "All kids' meals served with chips, salad and a juice box.", price: 15.00 },
            { title: "Chicken Tenders", description: "All kids' meals served with chips, salad and a juice box.", price: 15.00 },
            { title: "Kids' Momo (5 pcs)", description: "All kids' meals served with chips, salad and a juice box. Pork / Chicken / Buffalo / Veg.", price: 15.00 },
            { title: "Kids' Chicken Schnitzel / Parmi", description: "All kids' meals served with chips, salad and a juice box.", price: 15.00 }
        ]]
    ],
    coffee_drinks: [
        ["Hot Espresso", [
            { title: "Short Black", description: "A bold, concentrated shot of espresso.", price: 4.80 },
            { title: "Double Ristretto", description: "Two tightly pulled shots with a sweeter, more intense flavour and a velvety finish.", price: 5.50 },
            { title: "Long Black", description: "Rich espresso poured over hot water for a smooth, full-bodied cup with a lingering crema.", price: 5.50 },
            { title: "Cappuccino", description: "Espresso, steamed milk and airy foam.", price: 5.50 },
            { title: "Latte", description: "Espresso with steamed milk and a light layer of foam.", price: 5.50 },
            { title: "Hot Chocolate", description: "Rich, velvety hot chocolate.", price: 5.50 },
            { title: "Chai Latte", description: "Spiced chai with steamed milk.", price: 5.50 }
        ]],
        ["Tea Selection", [
            { title: "English Breakfast", description: "A robust, full-bodied black tea.", price: 5.00 },
            { title: "Earl Grey", description: "Fragrant black tea scented with bergamot.", price: 5.00 },
            { title: "Sencha Green Tea", description: "Japanese green tea with a fresh, grassy flavour.", price: 5.00 },
            { title: "Lemongrass & Ginger", description: "A zesty herbal infusion with warming ginger.", price: 5.00 },
            { title: "Traditional Nepalese Masala Chai", description: "Our house blend, brewed in-house.", price: 5.00 }
        ]],
        ["Cold-Pressed Juices", [
            { title: "Orange Juice", description: "Freshly pressed oranges with a sweet, zesty finish.", price: 10.00 },
            { title: "Green Juice", description: "A cold-pressed blend of crisp greens.", price: 10.00 },
            { title: "Add a Vodka or Gin Kick", description: "Make any juice a little more spirited.", price: 10.00 }
        ]],
        ["Iced Espresso", [
            { title: "Iced Latte", description: "Chilled espresso and cold milk over ice.", price: 7.00 },
            { title: "Iced Long Black", description: "Bold espresso over ice with a crisp finish.", price: 6.00 },
            { title: "Iced Mocha", description: "Double-shot espresso with chocolate and vanilla ice cream.", price: 7.00 },
            { title: "Iced Chocolate", description: "Cold, rich chocolate with a creamy finish.", price: 7.00 }
        ]],
        ["Customise Your Cup", [
            { title: "Extra Shot / Decaf", description: "Add an extra shot or make it decaf.", price: 1.00 },
            { title: "Syrup Flavours", description: "Add your choice of syrup flavour.", price: 0.50 },
            { title: "Large Upgrade", description: "Upgrade any drink to a large.", price: 1.00 }
        ]],
        ["Classic Shakes", [
            { title: "Caramel / Vanilla", description: "Your choice of buttery caramel or vanilla.", price: 7.00 },
            { title: "Chocolate / Strawberry", description: "Your choice of rich chocolate or fruity strawberry.", price: 7.00 },
            { title: "Strawberry Banana", description: "Sweet strawberries blended with ripe banana.", price: 7.00 },
            { title: "Coffee Shake", description: "Espresso blended with ice, vanilla ice cream and whipped cream.", price: 8.00 }
        ]],
        ["Alternative Milk", [
            { title: "Soy / Almond", description: "Alternative milk option.", price: 0.50 },
            { title: "Lactose-Free / Oat", description: "Alternative milk option.", price: 0.50 }
        ]]
    ],
    bar: [
        ["Cocktails", [
            { title: "Blue Lagoon", description: "Blue as Himalayan glacial lakes.", price: 18.00 },
            { title: "Classic Margarita", description: "Crisp citrus refresher.", price: 19.00 },
            { title: "Spiced Margarita", description: "A fiery chilli-salt kick.", price: 19.50 },
            { title: "Classic Mojito", description: "Muddled mint and lime.", price: 17.50 },
            { title: "Mango Passionfruit Mojito", description: "Tropical mango and passionfruit.", price: 19.50 },
            { title: "Piña Colada", description: "Creamy tropical classic.", price: 18.50 },
            { title: "Tequila Sunrise", description: "A vibrant citrus cocktail.", price: 18.00 },
            { title: "Espresso Martini", description: "Bold coffee classic.", price: 19.00 },
            { title: "Strawberry Daiquiri", description: "Sweet strawberry cocktail.", price: 21.00 },
            { title: "Dirty Chai Martini", description: "Warming Himalayan chai spices.", price: 22.00 }
        ]],
        ["Soft Drinks", [
            { title: "Soda / Tonic / Lemonade", description: "", price: 5.00 },
            { title: "Lemon Lime Bitters", description: "", price: 7.00 },
            { title: "Coke / Pepsi / Coke Zero", description: "", price: 5.00 },
            { title: "S.Pellegrino Sparkling", description: "", price: 7.00 },
            { title: "Red Bull", description: "", price: 8.00 }
        ]],
        ["Wine", [
            { title: "Alkoomi Cabernet", description: "Glass. Bottle $38.", price: 9.00 },
            { title: "Amberley Moscato", description: "Glass. Bottle $30.", price: 8.00 },
            { title: "Brown Brothers Prosecco", description: "Glass. Bottle $36.", price: 9.00 },
            { title: "Oyster Bay Sauvignon Blanc", description: "Glass. Bottle $39.", price: 9.00 },
            { title: "Plantagenet Cabernet", description: "Glass. Bottle $39.", price: 9.00 },
            { title: "Plantagenet Shiraz", description: "Glass. Bottle $39.", price: 9.00 },
            { title: "St Clair Sauvignon Blanc", description: "Glass. Bottle $39.", price: 9.00 },
            { title: "West Cape Howe Semillon", description: "Glass. Bottle $37.", price: 9.00 },
            { title: "West Cape Howe Cabernet", description: "Glass. Bottle $37.", price: 9.00 },
            { title: "Chardonnay", description: "Glass. Bottle $37.", price: 9.00 },
            { title: "Oyster Bay Rose", description: "Glass. Bottle $39.", price: 9.00 },
            { title: "De Bortoli Prosecco (200 ml)", description: "Glass. Bottle $12.", price: 9.00 },
            { title: "Fifth Leg Semillon Sauv. Blanc", description: "Glass. Bottle $36.", price: 8.00 },
            { title: "Fifth Leg Cabernet Sauv. Shiraz", description: "Glass. Bottle $36.", price: 8.00 }
        ]],
        ["Nepalese Bottled Beer", [
            { title: "Barahsinghe", description: "", price: 11.00 },
            { title: "Nepal Ice", description: "", price: 11.00 },
            { title: "Arna Strong", description: "", price: 11.00 }
        ]],
        ["Nepalese Spirits", [
            { title: "Old Durbar Whisky", description: "", price: 14.00 },
            { title: "8848 Vodka", description: "", price: 14.00 },
            { title: "Khukuri Rum", description: "", price: 14.00 }
        ]],
        ["Spirits · Single Serve", [
            { title: "Absolut Vodka", description: "", price: 11.00 },
            { title: "Bacardi", description: "", price: 10.00 },
            { title: "Baileys", description: "", price: 10.00 },
            { title: "Bombay", description: "", price: 11.00 },
            { title: "Black Bottle Brandy", description: "", price: 9.00 },
            { title: "Canadian Club", description: "", price: 9.00 },
            { title: "Captain Morgan", description: "", price: 9.00 },
            { title: "Cointreau", description: "", price: 11.00 },
            { title: "Grey Goose", description: "", price: 11.00 },
            { title: "Hendrick's", description: "", price: 12.00 },
            { title: "Jack Daniel's", description: "", price: 11.00 },
            { title: "Jim Beam", description: "", price: 9.00 },
            { title: "Johnnie Walker", description: "", price: 11.00 },
            { title: "Kahlua", description: "", price: 11.00 },
            { title: "Kraken", description: "", price: 11.00 },
            { title: "Maker's Mark", description: "", price: 12.00 },
            { title: "Midori", description: "", price: 11.00 },
            { title: "Sailor Jerry", description: "", price: 11.00 },
            { title: "Tequila", description: "", price: 11.00 },
            { title: "Glenfiddich", description: "", price: 14.00 }
        ]],
        ["Cans & Stubbies", [
            { title: "Bulmers Original Cider", description: "", price: 10.00 },
            { title: "Carlton Dry", description: "", price: 10.00 },
            { title: "Carlton Zero", description: "", price: 8.00 },
            { title: "Corona", description: "", price: 11.00 },
            { title: "Great Northern", description: "", price: 9.00 },
            { title: "Emu Export", description: "", price: 10.00 },
            { title: "One Fifty Lashes Pale Ale", description: "", price: 10.00 },
            { title: "Guinness", description: "", price: 10.00 }
        ]],
        ["Tap Beer", [
            { title: "Single Fin", description: "", price: 11.00 },
            { title: "Matso's Ginger Beer", description: "", price: 11.00 }
        ]]
    ]
};

function build() {
    const items = [];
    for (const [menu_group, sections] of Object.entries(groups)) {
        let sort_order = 0;
        for (const [category, rows] of sections) {
            for (const row of rows) {
                items.push({
                    title: row.title,
                    description: row.description || "",
                    price: row.price,
                    menu_group,
                    category,
                    is_best_seller: row.best ? 1 : 0,
                    sort_order: sort_order++
                });
            }
        }
    }
    return items;
}

module.exports = build();
