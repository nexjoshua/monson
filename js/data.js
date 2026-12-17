/* ==========================================================================
   MonSon catalogue
   SAMPLE DATA. Stores, names, fabrics and prices are placeholders. Replace them
   with your real partners before launch. Later this file can be replaced by a
   Supabase query that returns the same shape.

   One product per P(...) call:
     id, store, name, cat, type, price, fitNote, fabric, desc, colours, options
   Colours : [key, name, colour, layer]  layer = picture in assets/fit/ that the
             models wear. No layer means the piece is photo only.
   Options : photos = extra pictures in assets/img/x/ (first is shown big)
             cover  = the main picture is a full photo, not a cut-out
             only   = 'f' or 'm' when the piece is cut for one body only
             for    = work, weekend, night, trip, home   (used by Help me choose)
             mood   = plain, graphic, sharp, soft, tough (used by Help me choose)
   Main picture : assets/img/p/<id>-<colour key>.webp
   ========================================================================== */
window.MONSON = (function () {
  const U = ['S', 'M', 'L', 'XL', 'XXL'], W = ['XS', 'S', 'M', 'L', 'XL', 'XXL'], SH = ['36', '37', '38', '39', '40', '41', '42', '43', '44'], ONE = ['One size'];
  const products = [];
  const P = (id, store, name, cat, type, price, fitNote, fabric, desc, colors, o = {}) => products.push(Object.assign({ id, store, name, cat, type, price, fitNote, fabric, desc, photos: [], for: [], mood: [], sizes: cat === 'shoes' ? SH : cat === 'extras' ? ONE : o.only === 'f' ? W : U, cut: o.only === 'f' ? 'female' : o.only === 'm' ? 'male' : 'unisex', slot: { tops: 'top', outerwear: 'top', bottoms: 'bottom', shoes: 'shoes' }[o.as || cat] }, o, { colors: colors.map(([key, n, color, fit]) => ({ key, name: n, color, fit })) }));

  const stores = [
    { id: 'originals', name: 'MonSon Originals', city: 'Antipolo', own: true, about: 'Our own label. Heavy cotton, roomy cuts, and the mark on the chest.' },
    { id: 'habi', name: 'Habi Basics', city: 'Taytay', about: 'Plain tees, long sleeves and linen. The pieces under everything else.' },
    { id: 'norte', name: 'Norte Tailoring', city: 'Baguio', about: 'Shirts, suits and pressed trousers for work and weddings.' },
    { id: 'kanto', name: 'Kanto Denim', city: 'Marikina', about: 'Jeans and work jackets that soften with wear.' },
    { id: 'luntian', name: 'Luntian', city: 'Cebu', about: 'Knits, blouses and wide slacks cut for women.' },
    { id: 'tala', name: 'Tala Street', city: 'Quezon City', about: 'Bombers, zip jackets, hoodies and court sneakers.' },
    { id: 'sr', name: 'SR Select', city: 'Pasig', logo: 'assets/img/x/srlogo.webp', about: 'Graphic tees from small labels, a few of each.' },
    { id: 'ulit', name: 'Ulit Pre-loved', city: 'Cubao', about: 'Checked second-hand jackets and caps. One piece each, sold under its original label.' }
  ];

  /* MonSon Originals */
  P('mark-tee', 'originals', 'Mark tee', 'tops', 'T-shirt', 690, 'Oversized', 'Heavy cotton', 'A heavy cotton tee with dropped shoulders and the MonSon mark across the chest.', [['cobalt', 'Cobalt', '#4338dc', 'markcobalt'], ['ink', 'Ink', '#1b1b20', 'markink'], ['bone', 'Bone', '#ece9df', 'markbone']], { for: ['weekend', 'trip', 'night'], mood: ['graphic'] });
  P('ridge-overshirt', 'originals', 'Ridge striped overshirt', 'outerwear', 'Overshirt', 1290, 'Oversized', 'Brushed cotton', 'Wear it open over a tee. Fine stripes, a soft collar and sleeves that roll.', [['olive', 'Olive', '#6a6b43', 'overshirt']], { for: ['weekend', 'night', 'trip'], mood: ['tough', 'plain'] });
  P('pleat-trousers', 'originals', 'Pleated wide trousers', 'bottoms', 'Trousers', 1490, 'Wide leg', 'Wool blend', 'Two pleats, a straight fall from the hip and a light stack over the shoe.', [['black', 'Black', '#1d1d20', 'l3'], ['stone', 'Stone', '#c3b8a9', 'l1'], ['grey', 'Grey', '#70717a', 'l3grey'], ['olive', 'Olive', '#626246', 'l1olive']], { only: 'm', for: ['work', 'night', 'weekend'], mood: ['plain', 'sharp', 'graphic', 'soft'] });

  /* Habi Basics */
  P('six-tee', 'habi', 'Six-colour crew tee', 'tops', 'T-shirt', 349, 'Relaxed', 'Combed cotton', 'The plain tee you buy three of. Six colours, one shape, pre-shrunk.', [['yellow', 'Yellow', '#ce9f20', 'yellow'], ['black', 'Black', '#1a1a1c', 'black'], ['white', 'White', '#eeedea', 'white'], ['navy', 'Navy', '#16264a', 'navy'], ['red', 'Red', '#8c0e10', 'red'], ['maroon', 'Maroon', '#4a1014', 'maroon']], { photos: ['foldedsix'], for: ['weekend', 'home', 'trip'], mood: ['plain'] });
  P('wall-tee', 'habi', 'White weekday tee', 'tops', 'T-shirt', 329, 'Regular', 'Cotton jersey', 'A clean white crew neck. Not see-through, and it holds its collar.', [['white', 'White', '#eeedea', 'white']], { photos: ['whitetee'], for: ['weekend', 'home', 'work'], mood: ['plain'] });
  P('pack-tee', 'habi', 'White tee, pack of two', 'tops', 'T-shirt', 599, 'Regular', 'Cotton jersey', 'Two of the same white tee, for less than buying them one by one.', [['white', 'White', '#eeedea', 'white']], { photos: ['foldedwhite'], cover: 1, for: ['home', 'trip'], mood: ['plain'] });
  P('long-tee', 'habi', 'Long-line white tee', 'tops', 'T-shirt', 399, 'Relaxed', 'Cotton jersey', 'Cut longer in the body, so it shows under a jacket and stays tucked.', [['white', 'White', '#eeedea', 'white']], { photos: ['manwhite'], cover: 1, for: ['weekend', 'night'], mood: ['plain'] });
  P('curve-tee', 'habi', 'Curved-hem black tee', 'tops', 'T-shirt', 429, 'Regular', 'Bamboo blend', 'Soft, close at the arms, with a hem that curves at the sides.', [['black', 'Black', '#1a1a1c', 'black']], { photos: ['manblack'], cover: 1, for: ['night', 'weekend', 'work'], mood: ['plain', 'sharp'] });
  P('drape-tee', 'habi', 'Soft drape tee', 'tops', 'T-shirt', 459, 'Relaxed', 'Bamboo blend', 'A fluid tee with a wide neck. It falls instead of standing out.', [['navy', 'Navy', '#22335a', 'deepnavy'], ['black', 'Black', '#1a1a1c', 'black'], ['blush', 'Blush', '#e2c5b8', 'blush']], { photos: ['railtees'], cover: 1, for: ['work', 'weekend', 'home'], mood: ['soft', 'plain'] });
  P('core-tee', 'habi', 'Washed charcoal tee', 'tops', 'T-shirt', 379, 'Relaxed', 'Combed cotton', 'Garment-washed, so it is soft from the first day and will not shrink again.', [['charcoal', 'Charcoal', '#3e4045', 'charcoal']], { photos: ['charcoalclose'], cover: 1, for: ['weekend', 'home'], mood: ['plain', 'tough'] });
  P('hanger-tee', 'habi', 'Step-hem black tee', 'tops', 'T-shirt', 389, 'Regular', 'Combed cotton', 'Slightly longer at the back, with small side slits.', [['black', 'Black', '#1a1a1c', 'black']], { photos: ['threeblack'], for: ['weekend', 'night'], mood: ['plain'] });
  P('thermal-long', 'habi', 'Everyday long sleeve', 'tops', 'Long sleeve', 549, 'Regular', 'Cotton jersey', 'A crew-neck long sleeve with ribbed cuffs, for cold offices and early rides.', [['charcoal', 'Charcoal', '#2c2c2e', 'charcoallong'], ['black', 'Black', '#141414', 'charcoallong']], { photos: ['threeblack'], for: ['work', 'trip', 'home'], mood: ['plain'] });
  P('linen-top', 'habi', 'Linen one-button top', 'tops', 'Linen top', 890, 'Relaxed', 'Washed linen', 'No collar, one button, a seam down the front. Cooler than cotton on a hot day.', [['oat', 'Oat', '#cdc0b0', 'linenoat'], ['white', 'White', '#eeece7', 'linenwhite'], ['navy', 'Navy', '#283e58', 'linennavy']], { photos: ['linen'], cover: 1, for: ['trip', 'weekend', 'work'], mood: ['soft', 'sharp'] });
  P('crew-sweat', 'habi', 'White crew sweatshirt', 'tops', 'Sweatshirt', 790, 'Relaxed', 'Brushed fleece', 'Brushed inside, plain outside, with a deep ribbed hem.', [['white', 'White', '#f1eef2', 'sweatwhite']], { photos: ['sweatwhite'], for: ['home', 'weekend', 'trip'], mood: ['soft', 'plain'] });

  /* Norte Tailoring */
  P('office-shirt', 'norte', 'Sky office shirt', 'tops', 'Shirt', 1190, 'Regular', 'Cotton twill', 'A proper collar that stays up without a tie. Roll the sleeves after five.', [['sky', 'Sky', '#bccbea', 'shirtsky']], { photos: ['blueshirt'], cover: 1, for: ['work', 'night'], mood: ['sharp'] });
  P('field-shirt', 'norte', 'Blue pocket shirt', 'tops', 'Shirt', 1090, 'Regular', 'Cotton poplin', 'One chest pocket, a soft collar and a curved hem you can leave out.', [['blue', 'Blue', '#5f82bd', 'shirtblue']], { for: ['work', 'weekend', 'trip'], mood: ['sharp', 'plain'] });
  P('stripe-shirt', 'norte', 'Ink stripe shirt', 'tops', 'Shirt', 1290, 'Regular', 'Cotton poplin', 'Narrow ink stripes that turn at the yoke and cuffs.', [['ink', 'Ink stripe', '#4b4b54', 'shirtstripe']], { photos: ['stripes'], cover: 1, for: ['work', 'night'], mood: ['sharp', 'graphic'] });
  P('summer-shirt', 'norte', 'White short-sleeve shirt', 'tops', 'Shirt', 990, 'Regular', 'Cotton blend', 'Button-down collar and one pocket. Wear it closed for work or open over a tee.', [['white', 'White', '#e9e7e8', 'whiteshirt']], { photos: ['whiteshirt'], for: ['work', 'trip', 'weekend'], mood: ['sharp', 'soft'] });
  P('aisle-suit', 'norte', 'Aisle suit jacket', 'outerwear', 'Suit jacket', 4890, 'Tailored', 'Tropical wool', 'A light two-button jacket for weddings and interviews. Shown with a white shirt.', [['navy', 'Navy', '#1f2a4a', 'suit']], { for: ['work', 'night'], mood: ['sharp'] });
  P('aisle-trousers', 'norte', 'Aisle suit trousers', 'bottoms', 'Trousers', 1890, 'Tailored', 'Tropical wool', 'Pressed trousers cut to match the Aisle jacket. Plain front, slim hem.', [['navy', 'Navy', '#1b2240', 'l5']], { only: 'm', for: ['work', 'night'], mood: ['sharp', 'soft'] });
  P('derby', 'norte', 'Plain derby shoes', 'shoes', 'Shoes', 2690, 'True to size', 'Leather', 'Plain toe and a rubber heel. The pair that goes to work and to weddings.', [['brown', 'Brown', '#5a3020', 'l1'], ['black', 'Black', '#1b1b1f', 'l5']], { for: ['work', 'night'], mood: ['sharp', 'tough'] });

  /* Kanto Denim */
  P('straight-jeans', 'kanto', 'Straight jeans', 'bottoms', 'Jeans', 1290, 'Straight', 'Denim', 'Mid rise, straight leg, no stretch. They loosen a little after the first week.', [['mid', 'Mid wash', '#3f6394', 'l7'], ['dark', 'Dark wash', '#22344c', 'l4']], { only: 'm', for: ['weekend', 'trip', 'night'], mood: ['plain', 'tough', 'graphic', 'soft'] });
  P('baggy-jeans', 'kanto', 'High-waist wide jeans', 'bottoms', 'Jeans', 1390, 'Wide leg', 'Denim', 'High at the waist and wide from hip to hem.', [['light', 'Light wash', '#93abc8', 'l2'], ['mid', 'Mid wash', '#486492', 'l2mid']], { only: 'f', for: ['weekend', 'trip', 'night'], mood: ['plain', 'tough', 'graphic', 'soft'] });
  P('washed-trucker', 'kanto', 'Washed denim jacket', 'outerwear', 'Denim jacket', 1990, 'Regular', 'Denim', 'A light-wash trucker with metal buttons and two chest pockets.', [['blue', 'Light blue', '#8fb0d6']], { photos: ['denimjkt'], cover: 1, for: ['weekend', 'trip'], mood: ['tough'] });
  P('four-pocket', 'kanto', 'Four-pocket field jacket', 'outerwear', 'Jacket', 2290, 'Regular', 'Cotton twill', 'A twill work jacket with four flap pockets and sleeves that roll.', [['olive', 'Olive', '#5a6040', 'field']], { for: ['trip', 'weekend'], mood: ['tough'] });
  P('marigold-overshirt', 'kanto', 'Marigold snap overshirt', 'outerwear', 'Overshirt', 1490, 'Oversized', 'Cotton twill', 'A thick overshirt with snap buttons, in a colour you can find in a crowd.', [['gold', 'Marigold', '#c9821c']], { photos: ['mustard'], cover: 1, for: ['weekend', 'night'], mood: ['graphic', 'tough'] });
  P('plaid-shirt', 'kanto', 'Red plaid flannel', 'tops', 'Shirt', 990, 'Regular', 'Brushed cotton', 'Soft brushed plaid in red and ink, with one chest pocket.', [['red', 'Red plaid', '#8c2022', 'flannel']], { photos: ['flannel'], cover: 1, for: ['weekend', 'trip', 'night'], mood: ['tough', 'graphic'] });

  /* Luntian */
  P('cloud-knit', 'luntian', 'Cloud chunky knit', 'tops', 'Sweater', 1490, 'Relaxed', 'Wool blend', 'A thick rib knit with a raised neck. Made for Baguio and for strong aircon.', [['lilac', 'Lilac', '#b57fbf', 'lilacknit']], { photos: ['lilacknit'], for: ['trip', 'home', 'weekend'], mood: ['soft'] });
  P('fringe-poncho', 'luntian', 'Fringed poncho', 'tops', 'Poncho', 1190, 'One shape', 'Cotton crochet', 'Open crochet with a long fringe. Over swimwear, or over a slip dress at night.', [['cream', 'Cream', '#d9c7a6', 'poncho']], { photos: ['poncho'], only: 'f', for: ['trip', 'night', 'weekend'], mood: ['soft', 'graphic'] });
  P('sunday-blouse', 'luntian', 'Sunday blouse', 'tops', 'Blouse', 990, 'Regular', 'Viscose', 'A soft V-neck blouse with turned-up sleeves. Looks best tucked in.', [['rose', 'Rose', '#b5647a', 'blouse']], { only: 'f', for: ['work', 'night', 'weekend'], mood: ['soft', 'sharp'] });
  P('baby-tee', 'luntian', 'Ribbed baby tee', 'tops', 'T-shirt', 329, 'Fitted', 'Cotton rib', 'Short and close to the body. Pairs with anything high-waisted.', [['lilac', 'Lilac', '#b596de', 'babytee']], { only: 'f', for: ['weekend', 'night', 'home'], mood: ['plain', 'soft'] });
  P('wide-slacks', 'luntian', 'Wide pleated slacks', 'bottoms', 'Trousers', 1290, 'Wide leg', 'Crepe', 'High-waisted slacks with a wide, fluid leg and deep pockets.', [['cream', 'Cream', '#e2d8c8', 'l6'], ['black', 'Black', '#222226', 'l6black'], ['plum', 'Plum', '#583448', 'l6plum'], ['navy', 'Navy', '#22294a', 'l6navy']], { only: 'f', for: ['work', 'night', 'trip'], mood: ['sharp', 'soft', 'plain'] });

  /* Tala Street */
  P('fleece-zip', 'tala', 'Fleece-collar zip jacket', 'outerwear', 'Jacket', 1890, 'Regular', 'Nylon, fleece collar', 'Wind-proof outside, warm at the neck, with snapped pockets.', [['navy', 'Navy', '#26375c', 'navyzip']], { photos: ['navyzip'], for: ['trip', 'weekend'], mood: ['plain', 'tough'] });
  P('trail-zip', 'tala', 'Trail zip jacket', 'outerwear', 'Jacket', 1390, 'Regular', 'Light nylon', 'Thin enough to fold into a bag. Elastic at the cuffs and hem.', [['olive', 'Dark olive', '#2b2e22', 'olivezip']], { photos: ['olivezip'], for: ['trip', 'weekend'], mood: ['plain', 'tough'] });
  P('track-top', 'tala', 'Panel track top', 'outerwear', 'Track top', 1290, 'Regular', 'Light nylon', 'Black and olive panels with one white stripe on each arm.', [['black', 'Black and olive', '#1b1b20']], { photos: ['olivezip'], cover: 1, for: ['weekend', 'trip'], mood: ['graphic'] });
  P('bronze-bomber', 'tala', 'Bronze bomber', 'outerwear', 'Bomber', 1790, 'Regular', 'Satin nylon', 'A light bomber with a zipped pocket on the sleeve. The colour shifts in the sun.', [['rust', 'Bronze', '#a8593e', 'rustbomber']], { photos: ['rustbomber'], for: ['night', 'weekend', 'trip'], mood: ['tough', 'graphic'] });
  P('flight-bomber', 'tala', 'Black flight bomber', 'outerwear', 'Bomber', 1890, 'Regular', 'Satin nylon', 'A classic flight jacket. Shown open over a white tee.', [['black', 'Black', '#1d1f1e', 'bomber']], { photos: ['bomberblack'], cover: 1, for: ['night', 'weekend'], mood: ['tough', 'plain'] });
  P('violet-puffer', 'tala', 'Violet quilted puffer', 'outerwear', 'Puffer', 2490, 'Oversized', 'Quilted nylon', 'Wide quilting, a tall collar and knitted cuffs.', [['violet', 'Violet', '#8a3c8c']], { photos: ['puffer'], cover: 1, for: ['trip', 'night'], mood: ['graphic', 'soft'] });
  P('slouch-hoodie', 'tala', 'Slouch hoodie', 'outerwear', 'Hoodie', 1190, 'Oversized', 'Brushed fleece', 'Heavy fleece, a big hood and flat white cords.', [['lilac', 'Grape', '#8a6294']], { photos: ['hoodie'], cover: 1, for: ['home', 'weekend', 'trip'], mood: ['soft'] });
  P('court-sneaker', 'tala', 'Court sneakers', 'shoes', 'Shoes', 1890, 'True to size', 'Leather and rubber', 'A low, plain sneaker that goes with everything else on this page.', [['white', 'White', '#f6f5f1', 'l3'], ['grey', 'Grey', '#9a9ba0', 'l7']], { for: ['weekend', 'trip', 'home', 'night'], mood: ['plain', 'graphic', 'soft', 'tough'] });
  P('day-pack', 'tala', 'Day backpack', 'extras', 'Bag', 890, 'One size', 'Canvas', 'One big pocket, one small one. Fits a 15-inch laptop.', [['grey', 'Charcoal', '#33323a']], { photos: ['backpack'], for: ['work', 'trip'], mood: ['plain'] });

  /* SR Select: other labels' graphics, resold */
  P('tayson-tee', 'sr', 'Tây Sơn tee', 'tops', 'T-shirt', 790, 'Oversized', 'Heavy cotton', 'White serif lettering with red script under it, on a boxy black tee.', [['black', 'Black', '#222224', 'tayson']], { photos: ['tayson'], cover: 1, for: ['night', 'weekend'], mood: ['graphic'] });
  P('yireh-tee', 'sr', 'Yahweh Yireh tee', 'tops', 'T-shirt', 690, 'Relaxed', 'Cotton jersey', 'Arched lettering, wide apart. Worn rolled at the sleeves or straight.', [['black', 'Black', '#18181c', 'yahweh']], { photos: ['yahweh', 'yahwehwoman'], for: ['weekend'], mood: ['graphic', 'plain'] });
  P('type-tee', 'sr', 'Type Physics tee', 'tops', 'T-shirt', 750, 'Regular', 'Cotton jersey', 'A red planet and falling letters, printed on a washed white tee.', [['white', 'White', '#e2e7ec', 'typephysics']], { photos: ['typephysics'], cover: 1, for: ['weekend', 'trip'], mood: ['graphic'] });
  P('dandy-tee', 'sr', 'Dandy chest-print tee', 'tops', 'T-shirt', 650, 'Regular', 'Cotton jersey', 'A small moustached gentleman on the chest. Plain from any distance.', [['black', 'Black', '#1b1b1e', 'moustache']], { photos: ['moustache'], cover: 1, for: ['weekend', 'night', 'work'], mood: ['graphic', 'plain'] });
  P('club-back-tee', 'sr', 'Bourgeoisie back-print tee', 'tops', 'T-shirt', 750, 'Relaxed', 'Cotton jersey', 'Plain at the front. The whole joke is on the back.', [['black', 'Black', '#1a1a1c', 'black']], { photos: ['bourgeoisie'], cover: 1, fitText: 'The models show the plain front. The print is on the back.', for: ['weekend'], mood: ['graphic'] });
  P('script-tee', 'sr', 'Champion katakana tee', 'tops', 'T-shirt', 1290, 'Oversized', 'Heavy cotton', 'Katakana and script, one over the other, on an oversized white tee.', [['white', 'White', '#eeedea', 'champion']], { photos: ['champion'], cover: 1, for: ['weekend', 'night', 'trip'], mood: ['graphic'] });

  /* Ulit Pre-loved */
  P('moto-jacket', 'ulit', 'Worn-in moto jacket', 'outerwear', 'Leather jacket', 2890, 'Regular', 'Leather', 'Pebbled leather, a belted hem and snaps that still click. Softened by its first owner.', [['black', 'Black', '#1f1f1c']], { photos: ['leatherwide', 'leatherdark', 'leatherclose'], cover: 1, for: ['night'], mood: ['tough'] });
  P('city-biker', 'ulit', 'Zara Basic biker jacket', 'outerwear', 'Biker jacket', 1690, 'Fitted', 'Faux leather', 'Second-hand Zara. Silver zips, wide lapels, no peeling.', [['black', 'Black', '#19191a']], { photos: ['zara'], cover: 1, for: ['night', 'weekend'], mood: ['tough'] });
  P('open-biker', 'ulit', 'Soft biker jacket', 'outerwear', 'Biker jacket', 1790, 'Regular', 'Faux leather', 'A light biker that hangs open. Shown over a white button shirt.', [['black', 'Black', '#20241f', 'biker']], { photos: ['bikerwoman'], cover: 1, for: ['night', 'weekend'], mood: ['tough', 'sharp'] });
  P('oversized-moto', 'ulit', 'Oversized moto jacket', 'outerwear', 'Biker jacket', 2190, 'Oversized', 'Faux leather', 'Long and wide, with a flap pocket and a belt left hanging.', [['black', 'Black', '#121211']], { photos: ['redhead'], cover: 1, for: ['night'], mood: ['tough'] });
  P('suede-shearling', 'ulit', 'Bershka suede shearling coat', 'outerwear', 'Coat', 2390, 'Oversized', 'Faux suede', 'Second-hand Bershka. Rust outside, cream fleece inside.', [['rust', 'Rust', '#8a4220']], { photos: ['suede'], cover: 1, for: ['trip'], mood: ['soft', 'tough'] });
  P('shearling-biker', 'ulit', 'Tan shearling biker', 'outerwear', 'Jacket', 2290, 'Regular', 'Faux suede', 'A cropped biker in tan with a fleece collar and zipped cuffs.', [['tan', 'Tan', '#8a5236']], { photos: ['sherpa'], cover: 1, for: ['trip', 'night'], mood: ['soft', 'tough'] });
  P('utility-parka', 'ulit', 'Tan utility parka', 'outerwear', 'Parka', 1990, 'Oversized', 'Cotton canvas', 'Big flap pockets and a stand collar, cut wide enough for a hoodie.', [['tan', 'Tan', '#a06a48']], { photos: ['trench'], cover: 1, for: ['trip', 'weekend'], mood: ['tough'] });
  P('workwear-jacket', 'ulit', 'Hooded work jacket', 'outerwear', 'Jacket', 1890, 'Oversized', 'Cotton canvas', 'Heavy brown canvas with a printed label sewn inside the front.', [['tan', 'Brown', '#8c6038']], { photos: ['brownjkt'], cover: 1, for: ['weekend', 'trip'], mood: ['tough'] });
  P('rib-hang', 'ulit', 'Faded sage button-up', 'tops', 'Shirt', 590, 'Relaxed', 'Cotton', 'Years of sun gave it this colour. Soft, light and impossible to match.', [['sage', 'Sage', '#8e8c7c', 'shirtgreysage']], { photos: ['shirtgrey'], cover: 1, fitText: 'The models show the closest cut we have on file for this one.', for: ['trip', 'home', 'weekend'], mood: ['soft', 'plain'] });
  P('long-705', 'ulit', '705 long sleeve', 'tops', 'Long sleeve', 650, 'Relaxed', 'Heavy cotton', 'A small white 705 on the chest, ribbed cuffs, barely worn.', [['black', 'Black', '#141414', 'long705']], { photos: ['long705'], for: ['weekend', 'night'], mood: ['graphic', 'plain'] });
  P('duck-cap', 'ulit', 'Carhartt canvas cap', 'extras', 'Cap', 690, 'One size', 'Cotton canvas', 'Second-hand Carhartt in brown duck canvas. Adjustable at the back.', [['brown', 'Brown', '#9a5a2c']], { photos: ['carhartt'], cover: 1, for: ['weekend', 'trip'], mood: ['tough'] });
  P('watch-cap', 'ulit', 'Pumpkin watch cap', 'extras', 'Beanie', 350, 'One size', 'Wool blend', 'A thick knitted beanie with a folded brim and a blank patch.', [['orange', 'Pumpkin', '#a85220']], { photos: ['beanie'], for: ['trip'], mood: ['soft'] });

  /* Looks in the home line-up: real pieces on the seven models. */
  const looks = [
    { id: 'l1', name: 'Friday inuman', body: { who: 'l1', height: 176, weight: 70 }, items: [['plaid-shirt', 'red', 'M'], ['pleat-trousers', 'stone', 'M'], ['derby', 'brown', '42']] },
    { id: 'l2', name: 'Baguio weekend', body: { who: 'l2', height: 157, weight: 50 }, items: [['cloud-knit', 'lilac', 'S'], ['baggy-jeans', 'light', 'S'], ['court-sneaker', 'white', '37']] },
    { id: 'l3', name: 'Off duty', body: { who: 'l3', height: 170, weight: 62 }, items: [['mark-tee', 'cobalt', 'M'], ['pleat-trousers', 'black', 'M'], ['court-sneaker', 'white', '41']] },
    { id: 'l4', name: 'Barkada dinner', body: { who: 'l4', height: 174, weight: 72 }, items: [['ridge-overshirt', 'olive', 'L'], ['straight-jeans', 'dark', 'L'], ['court-sneaker', 'white', '42']] },
    { id: 'l5', name: 'Early flight', body: { who: 'l5', height: 182, weight: 78 }, items: [['fleece-zip', 'navy', 'L'], ['straight-jeans', 'mid', 'L'], ['court-sneaker', 'white', '43']] },
    { id: 'l6', name: 'Beach to bar', body: { who: 'l6', height: 163, weight: 60 }, items: [['fringe-poncho', 'cream', 'M'], ['wide-slacks', 'black', 'M'], ['court-sneaker', 'white', '38']] },
    { id: 'l7', name: 'First day at work', body: { who: 'l7', height: 167, weight: 60 }, items: [['office-shirt', 'sky', 'M'], ['aisle-trousers', 'navy', 'S'], ['derby', 'black', '41']] }
  ];

  /* Outfits photographed on the person, head to toe: [picture, person, top, bottom, shoes]. Picture: assets/img/looks/<name>.webp, 800 x 1600.
     Wherever a shopper picks exactly this outfit, the site shows the real photo instead of building it from layers. */
  let full = [
    ['l3-mark', 'l3', 'mark-tee:cobalt', 'pleat-trousers:black', 'court-sneaker:white'],
    ['l1-plaid', 'l1', 'plaid-shirt:red', 'pleat-trousers:stone', 'derby:brown'],
    ['l2-knit', 'l2', 'cloud-knit:lilac', 'baggy-jeans:light', 'court-sneaker:white'],
    ['l5-fleece', 'l5', 'fleece-zip:navy', 'straight-jeans:mid', 'court-sneaker:white'],
    ['l6-poncho', 'l6', 'fringe-poncho:cream', 'wide-slacks:black', 'court-sneaker:white'],
    ['l7-shirt', 'l7', 'office-shirt:sky', 'aisle-trousers:navy', 'derby:black'],
    ['l4-ridge', 'l4', 'ridge-overshirt:olive', 'straight-jeans:dark', 'court-sneaker:white'],
    ['l6-shirt', 'l6', 'office-shirt:sky', 'wide-slacks:navy', 'derby:black'],
    ['l7-field', 'l7', 'four-pocket:olive', 'aisle-trousers:navy', 'derby:black'],
    ['l5-suit', 'l5', 'aisle-suit:navy', 'aisle-trousers:navy', 'derby:black'],
    ['l2-baby', 'l2', 'baby-tee:lilac', 'baggy-jeans:light', 'court-sneaker:white'],
    ['l1-field', 'l1', 'field-shirt:blue', 'pleat-trousers:stone', 'derby:brown'],
    ['l6-blouse', 'l6', 'sunday-blouse:rose', 'wide-slacks:cream', 'court-sneaker:white'],
    ['l7-jeans', 'l7', 'four-pocket:olive', 'straight-jeans:mid', 'court-sneaker:grey']
  ];
  /* outfits that also have film clips, in assets/video/live/<name>/ */
  const live = ['l5-fleece'];
  full = full.map(([pic, who, ...o]) => { const [top, bottom, shoes] = o.map(x => x.split(':')); return { pic, who, top, bottom, shoes, live: live.includes(pic) }; });

  const cats = [['all', 'Everything'], ['tops', 'Tops'], ['outerwear', 'Jackets'], ['bottoms', 'Bottoms'], ['shoes', 'Shoes'], ['extras', 'Bags and caps']];
  const byId = Object.fromEntries(products.map(p => [p.id, p])), storeById = Object.fromEntries(stores.map(s => [s.id, s]));
  const color = (p, key) => p.colors.find(x => x.key === key) || p.colors[0];
  const img = (p, key) => `assets/img/p/${p.id}-${color(p, key).key}.webp`, photo = k => `assets/img/x/${k}.webp`;
  const canTry = p => !!p.colors[0].fit;
  return { stores, products, looks, full, cats, byId, storeById, color, img, photo, canTry, peso: n => '₱' + n.toLocaleString('en-PH') };
})();
