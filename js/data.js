/* Spaces Designer Homes — all default content.
   Everything the editor can change lives here, so a saved version is just this data plus changes. */

const IMG = 'assets/img/';

/* Photo library. Tags drive the search on "Our Projects". */
let PHOTOS = [
  // Lowell Contemporary
  { id: 'lowell-front', src: 'lowell-contemporary-front-view.jpg', project: 'lowell-contemporary', town: 'Lowell', type: 'custom', cat: 'FullFront', desc: 'modern front of the home', tags: 'modern contemporary front outside' },
  { id: 'lowell-living', src: 'lowell-005.jpg', project: 'lowell-contemporary', town: 'Lowell', type: 'custom', cat: 'LivingAreas', desc: 'living room with gas fireplace', tags: 'living room fireplace modern' },
  { id: 'lowell-dining', src: 'lowell-008.jpg', project: 'lowell-contemporary', town: 'Lowell', type: 'custom', cat: 'Kitchen', desc: 'open kitchen and dining area', tags: 'dining table kitchen open' },
  { id: 'lowell-kitchen', src: 'lowell-009.jpg', project: 'lowell-contemporary', town: 'Lowell', type: 'custom', cat: 'Kitchen', desc: 'modern white kitchen island', tags: 'kitchen island white modern' },
  { id: 'lowell-kitchen2', src: 'lowell-015.jpg', project: 'lowell-contemporary', town: 'Lowell', type: 'custom', cat: 'Kitchen', desc: 'kitchen island with stools and range hood', tags: 'kitchen island stools hood' },
  { id: 'lowell-bed', src: 'lowell-016.jpg', project: 'lowell-contemporary', town: 'Lowell', type: 'custom', cat: 'Bedrooms', desc: 'primary bedroom suite', tags: 'bedroom primary suite' },
  { id: 'lowell-bath', src: 'lowell-018.jpg', project: 'lowell-contemporary', town: 'Lowell', type: 'custom', cat: 'SecondaryBaths', desc: 'bathroom vanity and desk', tags: 'bathroom vanity' },
  { id: 'lowell-bed2', src: 'lowell-025.jpg', project: 'lowell-contemporary', town: 'Lowell', type: 'custom', cat: 'Bedrooms', desc: 'guest bedroom', tags: 'bedroom guest' },
  { id: 'lowell-hall', src: 'lowell-002.jpg', project: 'lowell-contemporary', town: 'Lowell', type: 'custom', cat: 'IntFrontEntrance', desc: 'entry hall with light wood floors', tags: 'hallway entry' },
  { id: 'lowell-porch', src: 'lowell-030.jpg', project: 'lowell-contemporary', town: 'Lowell', type: 'custom', cat: 'OtherAngles', desc: 'covered screened porch', tags: 'screened porch patio covered outdoor living' },
  // Holland Cottage
  { id: 'holland-front', src: 'holland-cottage.jpg', project: 'holland-cottage', town: 'Holland', type: 'custom', cat: 'FullFront', desc: 'white ranch-style home with front walkway', tags: 'cottage white front outside ranch' },
  { id: 'holland-wide', src: 'holland-cottage-hero-image.jpg', project: 'holland-cottage', town: 'Holland', type: 'custom', cat: 'FullFront', desc: 'wide view of the white cottage front', tags: 'cottage white front outside wide' },
  { id: 'holland-kitchen', src: 'holland-cottage-kitchen.jpg', project: 'holland-cottage', town: 'Holland', type: 'custom', cat: 'Kitchen', desc: 'kitchen with navy island and white cabinets', tags: 'kitchen cabinets' },
  { id: 'holland-island', src: 'holland-cottage-kitchen-island-and-living.jpg', project: 'holland-cottage', town: 'Holland', type: 'custom', cat: 'Kitchen', desc: 'open kitchen island and living area', tags: 'kitchen island living open' },
  { id: 'holland-dining', src: 'holland-cottage-kitchen-and-dining.jpg', project: 'holland-cottage', town: 'Holland', type: 'custom', cat: 'Kitchen', desc: 'kitchen and dining area', tags: 'kitchen dining' },
  { id: 'holland-fire', src: 'holland-cottage-living-room-fire-place.jpg', project: 'holland-cottage', town: 'Holland', type: 'custom', cat: 'LivingAreas', desc: 'living room with linear fireplace and shiplap wall', tags: 'living room fireplace' },
  { id: 'holland-wall', src: 'holland-cottage-custom-wall.jpg', project: 'holland-cottage', town: 'Holland', type: 'custom', cat: 'LivingAreas', desc: 'custom built-in wall detail', tags: 'custom wall built-in millwork detail' },
  { id: 'holland-sun', src: 'holland-cottage-sun-room.jpg', project: 'holland-cottage', town: 'Holland', type: 'custom', cat: 'LivingAreas', desc: 'sunroom with windows', tags: 'sunroom sun room windows' },
  { id: 'holland-mud', src: 'holland-cottage-mudroom.jpg', project: 'holland-cottage', town: 'Holland', type: 'custom', cat: 'Mudroom', desc: 'mudroom with lockers', tags: 'mudroom mud room lockers entry' },
  { id: 'holland-pantry', src: 'holland-cottage-pantry.jpg', project: 'holland-cottage', town: 'Holland', type: 'custom', cat: 'Kitchen', desc: 'pantry storage', tags: 'pantry storage' },
  { id: 'holland-bed', src: 'holland-cottage-bedroom.jpg', project: 'holland-cottage', town: 'Holland', type: 'custom', cat: 'Bedrooms', desc: 'bedroom with double closet doors', tags: 'bedroom' },
  { id: 'holland-bath', src: 'holland-cottage-shower-and-bath.jpg', project: 'holland-cottage', town: 'Holland', type: 'custom', cat: 'SecondaryBaths', desc: 'bathroom with glass walk-in shower and white vanity', tags: 'bathroom shower tub' },
  // South Haven Living
  { id: 'southhaven-front', src: 'south-haven-living-front-of-house.jpg', project: 'south-haven-living', town: 'South Haven', type: 'custom', cat: 'FullFront', desc: 'two-story home with wraparound porch', tags: 'front outside' },
  { id: 'southhaven-wide', src: 'south-haven-living-zoomed-out.jpg', project: 'south-haven-living', town: 'South Haven', type: 'custom', cat: 'Aerial', desc: 'home with wraparound porch and wide lawn', tags: 'outside lot wide' },
  { id: 'southhaven-kitchen', src: 'south-haven-living-kitchen-and-dining.jpg', project: 'south-haven-living', town: 'South Haven', type: 'custom', cat: 'Kitchen', desc: 'kitchen with blue island stools and dining table', tags: 'kitchen dining' },
  { id: 'southhaven-island', src: 'south-haven-living-kitchen-island.jpg', project: 'south-haven-living', town: 'South Haven', type: 'custom', cat: 'Kitchen', desc: 'kitchen island', tags: 'kitchen island' },
  { id: 'southhaven-loft', src: 'south-haven-living-living-room-and-loft.jpg', project: 'south-haven-living', town: 'South Haven', type: 'custom', cat: 'LivingAreas', desc: 'vaulted living room and loft', tags: 'living room loft vaulted' },
  { id: 'southhaven-fire', src: 'south-haven-living-fire-place.jpg', project: 'south-haven-living', town: 'South Haven', type: 'custom', cat: 'LivingAreas', desc: 'living room fireplace', tags: 'fireplace living' },
  { id: 'southhaven-overlook', src: 'south-haven-living-loft-overlook.jpg', project: 'south-haven-living', town: 'South Haven', type: 'custom', cat: 'LivingAreas', desc: 'loft overlook and stairs', tags: 'loft overlook stairs' },
  { id: 'southhaven-bath', src: 'south-haven-living-bath-and-shower.jpg', project: 'south-haven-living', town: 'South Haven', type: 'custom', cat: 'SecondaryBaths', desc: 'bathroom with glass shower and black fixtures', tags: 'bathroom shower' },
  // Spring Lake
  { id: 'springlake-front', src: 'springlake-front.jpg', project: 'spring-lake', town: 'Spring Lake', type: 'custom', cat: 'FullFront', desc: 'two-story home with white siding and covered porch', tags: 'front outside' },
  { id: 'springlake-dining', src: 'spring-lake-dining-room.jpg', project: 'spring-lake', town: 'Spring Lake', type: 'custom', cat: 'LivingAreas', desc: 'dining room with glass pendant chandelier', tags: 'dining room' },
  { id: 'springlake-shower', src: 'spring-lake-shower.jpg', project: 'spring-lake', town: 'Spring Lake', type: 'custom', cat: 'SecondaryBaths', desc: 'tiled shower with niche and handheld shower head', tags: 'shower bathroom tile' },
  { id: 'springlake-lockers', src: '2025-11-img_3343.jpg', project: 'spring-lake', town: 'Spring Lake', type: 'custom', cat: 'Mudroom', desc: 'built-in navy mudroom lockers', tags: 'mudroom lockers built-in navy cabinet' },
  { id: 'springlake-stairs', src: '2025-11-img_3346-1.jpg', project: 'spring-lake', town: 'Spring Lake', type: 'custom', cat: 'LivingAreas', desc: 'staircase with railing', tags: 'staircase stairs railing' },
  // Muskegon Dune
  { id: 'muskegon-front', src: '2025-10-img_1031.jpg', project: 'muskegon-dune', town: 'Muskegon', type: 'custom', cat: 'Aerial', desc: 'aerial view of the modern dune home', tags: 'dune lake aerial outside modern' },
  { id: 'muskegon-deck', src: 'muskegon-deck-lake-view-v2.jpg', /* Dec 21 2026 (Tim): telephone pole and wires retouched out; v2 also removes the neighbor houses and garage; original 2025-10-img_1002.jpg kept */ project: 'muskegon-dune', town: 'Muskegon', type: 'custom', cat: 'OtherAngles', desc: 'deck with lake view', tags: 'deck lake view water porch' },
  { id: 'muskegon-living', src: '2025-10-img_1006.jpg', project: 'muskegon-dune', town: 'Muskegon', type: 'custom', cat: 'LivingAreas', desc: 'living room with lake view windows', tags: 'living room lake view windows built-in' },
  { id: 'muskegon-kitchen', src: '2025-10-img_1009-1.jpg', project: 'muskegon-dune', town: 'Muskegon', type: 'custom', cat: 'Kitchen', desc: 'kitchen with open shelves', tags: 'kitchen open shelves' },
  // Fennville Cottage (high-res print photos)
  { id: 'fennville-patio', src: 'p-fennville-patio.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'OtherAngles', desc: 'patio with fire pit and stone steps', tags: 'patio fire pit stone steps outside woods' },
  { id: 'fennville-side', src: 'p-fennville-side.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'OtherAngles', desc: 'side of the modern cottage', tags: 'outside yard modern cottage' },
  { id: 'fennville-porch', src: 'p-fennville-porch.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'OtherAngles', desc: 'covered screened porch', tags: 'screened porch covered outdoor living woods' },
  { id: 'fennville-living', src: 'p-fennville-living.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'LivingAreas', desc: 'living room with tile fireplace', tags: 'living room fireplace tile' },
  { id: 'fennville-living2', src: 'p-fennville-living2.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'LivingAreas', desc: 'open vaulted living room', tags: 'living room open vaulted' },
  { id: 'fennville-kitchen', src: 'p-fennville-kitchen.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'Kitchen', desc: 'kitchen with pendant lights and range', tags: 'kitchen pendant lights range' },
  { id: 'fennville-island', src: 'p-fennville-island.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'Kitchen', desc: 'kitchen island with stools', tags: 'kitchen island stools' },
  { id: 'fennville-kitchen2', src: 'p-fennville-kitchen2.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'Kitchen', desc: 'open kitchen and dining', tags: 'kitchen dining open' },
  { id: 'fennville-dining', src: 'p-fennville-dining.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'LivingAreas', desc: 'dining room with windows', tags: 'dining room windows table' },
  { id: 'fennville-bath', src: 'p-fennville-bath.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'SecondaryBaths', desc: 'bathroom vanity with green cabinet', tags: 'bathroom vanity green cabinet brass' },
  { id: 'fennville-bed', src: 'p-fennville-bed.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'Bedrooms', desc: 'bedroom with green accent wall', tags: 'bedroom green accent wall' },
  { id: 'fennville-tub', src: 'p-fennville-tub.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'SecondaryBaths', desc: 'bathroom soaking tub and shower', tags: 'bathroom soaking tub shower' },
  { id: 'fennville-shower', src: 'p-fennville-shower.jpg', project: 'fennville-cottage', town: 'Fennville', type: 'custom', cat: 'OtherAngles', desc: 'outdoor shower', tags: 'outdoor shower siding' },
  // Pool House (high-res print photos)
  { id: 'pool-house', src: 'p-pool-house.jpg', project: 'pool-house', town: 'West Michigan', type: 'addition', cat: 'FullFront', desc: 'pool house from the backyard', tags: 'pool house outside backyard' },
  { id: 'pool-wide', src: 'p-pool-wide.jpg', project: 'pool-house', town: 'West Michigan', type: 'addition', cat: 'OtherAngles', desc: 'backyard pool and lounge area', tags: 'pool backyard trees lounge' },
  { id: 'pool-deck', src: 'p-pool-deck.jpg', project: 'pool-house', town: 'West Michigan', type: 'addition', cat: 'OtherAngles', desc: 'pool deck', tags: 'pool deck backyard' },
  { id: 'pool-kitchen', src: 'p-pool-kitchen.jpg', project: 'pool-house', town: 'West Michigan', type: 'addition', cat: 'Kitchen', desc: 'pool house kitchenette', tags: 'pool house kitchenette wood ceiling' },
  { id: 'pool-dining', src: 'p-pool-dining.jpg', project: 'pool-house', town: 'West Michigan', type: 'addition', cat: 'LivingAreas', desc: 'pool house dining area with wood ceiling', tags: 'pool house dining wood ceiling' },
  { id: 'pool-living', src: 'p-pool-living.jpg', project: 'pool-house', town: 'West Michigan', type: 'addition', cat: 'LivingAreas', desc: 'pool house interior with wood ceiling', tags: 'pool house interior wood ceiling' },
  { id: 'pool-back', src: 'p-pool-back.jpg', project: 'pool-house', town: 'West Michigan', type: 'addition', cat: 'OtherAngles', desc: 'back of the pool house', tags: 'pool house back outside' },
  { id: 'pool-yard', src: 'p-pool-yard.jpg', project: 'pool-house', town: 'West Michigan', type: 'addition', cat: 'OtherAngles', desc: 'backyard lawn and pool', tags: 'backyard lawn pool' },
  // Modern Farmhouse (high-res print photos)
  { id: 'farm-front', src: 'p-farm-front.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'FullFront', desc: 'white farmhouse front with garage', tags: 'white farmhouse black windows garage front outside' },
  { id: 'farm-entry', src: 'p-farm-entry.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'IntFrontEntrance', desc: 'entry foyer and front door', tags: 'entry foyer front door' },
  { id: 'farm-living', src: 'p-farm-living.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'LivingAreas', desc: 'vaulted living room with beams and fireplace', tags: 'living room vaulted beams fireplace' },
  { id: 'farm-kitchen', src: 'p-farm-kitchen.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'Kitchen', desc: 'kitchen island with gold pendants and beams', tags: 'kitchen island gold pendants beams' },
  { id: 'farm-island', src: 'p-farm-island.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'Kitchen', desc: 'white oak kitchen island with hood', tags: 'kitchen island white oak hood' },
  { id: 'farm-stairs', src: 'p-farm-stairs.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'LivingAreas', desc: 'hall stairs and dining', tags: 'hall stairs dining' },
  { id: 'farm-mudroom', src: 'p-farm-mudroom.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'Mudroom', desc: 'white oak mudroom lockers', tags: 'mudroom lockers built-in white oak' },
  { id: 'farm-powder', src: 'p-farm-powder.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'SecondaryBaths', desc: 'powder room with black marble', tags: 'powder room black marble' },
  { id: 'farm-bed', src: 'p-farm-bed.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'Bedrooms', desc: 'primary bedroom with beams', tags: 'primary bedroom beams' },
  { id: 'farm-bath', src: 'p-farm-bath.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'MasterBath', desc: 'primary bathroom shower and vanity', tags: 'primary bathroom shower vanity tile' },
  { id: 'farm-bed2', src: 'p-farm-bed2.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'Bedrooms', desc: 'bedroom with black ceiling', tags: 'bedroom black ceiling' },
  { id: 'farm-lower', src: 'p-farm-lower.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'LivingAreas', desc: 'lower level family room', tags: 'lower level family room' },
  { id: 'farm-bed3', src: 'p-farm-bed3.jpg', project: 'modern-farmhouse', town: 'Lake Allegan', type: 'custom', cat: 'Bedrooms', desc: 'bedroom with arched headboard', tags: 'bedroom arched headboard' },
  // Lakefront craftsman
  { id: 'lakefront-front', src: 'hero-image.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'FullFront', desc: 'craftsman home with blue siding on the Thornapple River', tags: 'river front craftsman blue siding thornapple' },
  { id: 'lakefront-front2', src: 'guide-craftsman-front.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'FullFront', desc: 'craftsman front with garage', tags: 'craftsman front garage blue siding' },
  // Thornapple River Craftsman, Ada: unedited photos from the Drive folder (Dec 21 2026).
  { id: 'thornapple-great-room', src: 'thornapple-great-room.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'LivingAreas', desc: 'two-story great room with stone fireplace and river views', tags: 'great room living stone fireplace two story windows river view' },
  { id: 'thornapple-great-room-2', src: 'thornapple-great-room-2.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'LivingAreas', desc: 'great room windows over the Thornapple River', tags: 'great room living stone fireplace windows river view' },
  { id: 'thornapple-great-room-3', src: 'thornapple-great-room-3.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'LivingAreas', desc: 'stone fireplace with built-in shelves', tags: 'great room living stone fireplace built-ins' },
  { id: 'thornapple-great-room-kitchen', src: 'thornapple-great-room-kitchen.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'LivingAreas', desc: 'great room open to the kitchen', tags: 'great room living open kitchen' },
  { id: 'thornapple-dining', src: 'thornapple-dining.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'LivingAreas', desc: 'dining room with river view windows', tags: 'dining room chandelier river view' },
  { id: 'thornapple-sunroom', src: 'thornapple-sunroom.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'LivingAreas', desc: 'sunroom with wood ceiling over the river', tags: 'sunroom porch wood ceiling river view' },
  { id: 'thornapple-fireplace-window', src: 'thornapple-fireplace-window.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'LivingAreas', desc: 'tall windows beside the stone fireplace', tags: 'living stone fireplace windows' },
  { id: 'thornapple-kitchen', src: 'thornapple-kitchen.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Kitchen', desc: 'white kitchen with large island and pendant lights', tags: 'kitchen white island pendants' },
  { id: 'thornapple-kitchen-island', src: 'thornapple-kitchen-island.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Kitchen', desc: 'kitchen island with farmhouse sink', tags: 'kitchen island farmhouse sink' },
  { id: 'thornapple-kitchen-range', src: 'thornapple-kitchen-range.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Kitchen', desc: 'gas range with tile backsplash', tags: 'kitchen range hood backsplash' },
  { id: 'thornapple-kitchen-2', src: 'thornapple-kitchen-2.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Kitchen', desc: 'kitchen with double ovens', tags: 'kitchen island ovens' },
  { id: 'thornapple-kitchen-view', src: 'thornapple-kitchen-view.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Kitchen', desc: 'kitchen sink with river view', tags: 'kitchen sink river view' },
  { id: 'thornapple-pantry', src: 'thornapple-pantry.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Kitchen', desc: 'walk-in pantry with wood counter', tags: 'pantry shelves wood counter' },
  { id: 'thornapple-mudroom', src: 'thornapple-mudroom.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Mudroom', desc: 'mudroom lockers with bench', tags: 'mudroom lockers bench' },
  { id: 'thornapple-laundry', src: 'thornapple-laundry.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Mudroom', desc: 'teal laundry room with wood counter', tags: 'laundry room teal cabinets sink' },
  { id: 'thornapple-primary-bath', src: 'thornapple-primary-bath.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'MasterBath', desc: 'primary bath with double vanity and walk-in shower', tags: 'primary bathroom double vanity shower marble' },
  { id: 'thornapple-primary-shower', src: 'thornapple-primary-shower.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'MasterBath', desc: 'marble walk-in shower', tags: 'primary bathroom shower marble glass' },
  { id: 'thornapple-bath', src: 'thornapple-bath.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'SecondaryBaths', desc: 'bathroom with double vanity', tags: 'bathroom double vanity' },
  { id: 'thornapple-bath-2', src: 'thornapple-bath-2.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'SecondaryBaths', desc: 'double vanity and closet', tags: 'bathroom vanity closet' },
  { id: 'thornapple-bath-3', src: 'thornapple-bath-3.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'SecondaryBaths', desc: 'bathroom with granite vanity', tags: 'bathroom vanity granite' },
  { id: 'thornapple-powder', src: 'thornapple-powder.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'SecondaryBaths', desc: 'powder room with round mirror', tags: 'bathroom powder room mirror shiplap' },
  { id: 'thornapple-bedroom', src: 'thornapple-bedroom.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Bedrooms', desc: 'bedroom with tray ceiling and river view', tags: 'bedroom tray ceiling river view' },
  { id: 'thornapple-bedroom-2', src: 'thornapple-bedroom-2.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Bedrooms', desc: 'bedroom with built-in shelves', tags: 'bedroom chandelier built-ins' },
  { id: 'thornapple-bedroom-3', src: 'thornapple-bedroom-3.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Bedrooms', desc: 'bedroom with window seat view', tags: 'bedroom chandelier river view' },
  { id: 'thornapple-bedroom-4', src: 'thornapple-bedroom-4.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Bedrooms', desc: 'bedroom with river view', tags: 'bedroom river view' },
  { id: 'thornapple-closet', src: 'thornapple-closet.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Bedrooms', desc: 'window seat and built-in dresser', tags: 'bedroom closet built-in window seat' },
  { id: 'thornapple-walk-in-closet', src: 'thornapple-walk-in-closet.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Bedrooms', desc: 'walk-in closet with island', tags: 'closet walk-in island' },
  { id: 'thornapple-lower-level', src: 'thornapple-lower-level.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Other', desc: 'lower-level family room with river views', tags: 'lower level family room walkout river view' },
  { id: 'thornapple-lower-level-bar', src: 'thornapple-lower-level-bar.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Other', desc: 'lower-level kitchenette', tags: 'lower level kitchenette bar' },
  { id: 'thornapple-lower-level-2', src: 'thornapple-lower-level-2.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Other', desc: 'lower-level family room and stairs', tags: 'lower level family room stairs' },
  { id: 'thornapple-lower-level-3', src: 'thornapple-lower-level-3.jpg', project: 'thornapple-river-craftsman', town: 'Ada', type: 'custom', cat: 'Other', desc: 'lower-level family room', tags: 'lower level family room' },
  { id: 'wooded-drive', src: 'guide-wooded-drive.jpg', project: 'more-work', town: 'West Michigan', type: 'custom', cat: 'FullFront', desc: 'wooded driveway', tags: 'woods trees driveway outside' },
  // Not a Spaces project: a free Unsplash photo (Unsplash License, by Krystal Fuller), used on the buildable-lots post. Kept out of project galleries.
  { id: 'mi-dunes', src: 'lake-michigan-dunes-grand-mere.jpg', project: 'stock', town: 'Michigan', type: 'custom', cat: 'FullFront', tags: 'lake michigan dunes beach lakeshore', alt: 'Lake Michigan dunes at Grand Mere State Park, Stevensville, Michigan' },
  { id: "town-lowell-summer", src: "town-lowell-fallasburg-bridge-summer.jpg", project: 'stock', town: 'Michigan', type: 'custom', cat: 'FullFront', tags: 'town', alt: "The wooden Fallasburg Covered Bridge over the Flat River near Lowell, Michigan, in summer", caption: "The Fallasburg Covered Bridge near Lowell, in summer", credit: {"title": "Fallasburg Covered Bridge7", "by": "Darcyjeh5", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "file": "https://commons.wikimedia.org/wiki/File:Fallasburg_Covered_Bridge7.jpg", "via": "via Wikimedia Commons"} },
  { id: "town-lowell-fall", src: "town-lowell-fallasburg-bridge-fall.jpg", project: 'stock', town: 'Michigan', type: 'custom', cat: 'FullFront', tags: 'town', alt: "The Fallasburg Covered Bridge near Lowell, Michigan, with fall color", caption: "The same bridge in the fall", credit: {"title": "Fallasburg bridge", "by": "Christian Collins", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "file": "https://commons.wikimedia.org/wiki/File:Fallasburg_bridge_(30090008494).jpg", "via": "via Wikimedia Commons"} },
  { id: "town-muskegon", src: "town-muskegon-skyline-lake.jpg", project: 'stock', town: 'Michigan', type: 'custom', cat: 'FullFront', tags: 'town', alt: "Downtown Muskegon, Michigan, seen across Muskegon Lake", caption: "Downtown Muskegon across Muskegon Lake", credit: {"title": "Muskegon skyline and lake", "by": "bigmikesndtech", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "file": "https://commons.wikimedia.org/wiki/File:Muskegon_skyline_and_lake.jpg", "via": "via Wikimedia Commons"} },
  { id: "town-grand-haven", src: "town-grand-haven-lighthouses-winter.jpg", project: 'stock', town: 'Michigan', type: 'custom', cat: 'FullFront', tags: 'town', alt: "The Grand Haven pier and its two red lighthouses in winter, Grand Haven, Michigan", caption: "The Grand Haven pier lighthouses in winter", credit: {"title": "Grand Haven MI Lighthouses in winter", "by": "Wayne Silver", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "file": "https://commons.wikimedia.org/wiki/File:Grand_Haven_MI_Lighthouses_in_winter.jpg", "via": "via Wikimedia Commons"} },
  { id: "town-south-haven", src: "town-south-haven-pierhead-light.jpg", project: 'stock', town: 'Michigan', type: 'custom', cat: 'FullFront', tags: 'town', alt: "The red South Haven South Pierhead Light at the end of its pier on Lake Michigan, South Haven, Michigan", caption: "The South Haven South Pierhead Light", credit: {"title": "South Haven South Pierhead Light", "by": "Carol M. Highsmith", "license": "Public domain", "file": "https://commons.wikimedia.org/wiki/File:South_Haven_South_Pierhead_Light_is_a_lighthouse_in_Michigan_LCCN2011630330.tif", "via": "Library of Congress, via Wikimedia Commons"} },
  { id: "town-saugatuck", src: "town-saugatuck-aerial-kalamazoo-river.jpg", project: 'stock', town: 'Michigan', type: 'custom', cat: 'FullFront', tags: 'town', alt: "Aerial view of Saugatuck, Michigan, its marinas on the Kalamazoo River and the wooded dunes toward Lake Michigan", caption: "Saugatuck from the air, with the Kalamazoo River and Lake Michigan beyond", credit: {"title": "Saugatuck, Michigan", "by": "WMrapids", "license": "CC0", "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/", "file": "https://commons.wikimedia.org/wiki/File:Saugatuck,_Michigan.jpg", "via": "via Wikimedia Commons"} },
  { id: "town-holland", src: "town-holland-de-zwaan-windmill-tulips.jpg", project: 'stock', town: 'Michigan', type: 'custom', cat: 'FullFront', tags: 'town', alt: "Red tulips in front of the De Zwaan windmill on Windmill Island, Holland, Michigan", caption: "De Zwaan windmill and tulips on Windmill Island", credit: {"title": "De Zwaan (windmill)", "by": "Astridmigu7", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "file": "https://commons.wikimedia.org/wiki/File:De_Zwaan_(windmill).jpg", "via": "via Wikimedia Commons"} },
  { id: 'sunroom', src: 'sunroom-copy.jpg', project: 'more-work', town: 'West Michigan', type: 'addition', cat: 'LivingAreas', desc: 'sunroom addition with wood ceiling', tags: 'sunroom addition brick wood ceiling' },
  // Remodels
  { id: 'remodel-bath', src: 'bathroom-remodel.jpg', project: 'remodels', town: 'West Michigan', type: 'remodel', cat: 'SecondaryBaths', desc: 'remodeled bathroom with tiled glass walk-in shower', label: 'Bathroom: Glass walk-in shower with full tile', tags: 'bathroom remodel' },
  { id: 'remodel-laundry', src: 'laundry-remodel.jpg', project: 'remodels', town: 'West Michigan', type: 'remodel', cat: 'Mudroom', desc: 'remodeled laundry room with white cabinets', label: 'Laundry: White cabinets and a fresh, bright layout', tags: 'laundry room remodel' },
  { id: 'remodel-mud', src: 'mud-room-remodel.jpg', project: 'remodels', town: 'West Michigan', type: 'remodel', cat: 'Mudroom', desc: 'remodeled mudroom with lockers', label: 'Mudroom: Built-in lockers for coats and gear', tags: 'mudroom remodel lockers' },
  { id: 'remodel-pantry', src: 'pantry-remodel.jpg', project: 'remodels', town: 'West Michigan', type: 'remodel', cat: 'Kitchen', desc: 'remodeled walk-in pantry with floor-to-ceiling shelves', label: 'Pantry: Walk-in pantry with floor-to-ceiling shelves', tags: 'pantry remodel storage' },
  { id: 'remodel-shower', src: 'golden-view07.jpg', project: 'remodels', town: 'West Michigan', type: 'remodel', cat: 'SecondaryBaths', desc: 'remodeled shower with barn door', label: 'Shower: Tiled shower with a sliding barn door', tags: 'shower barn door bathroom remodel' },
  { id: 'remodel-kitchen', src: 'home8.jpg', project: 'remodels', town: 'West Michigan', type: 'remodel', cat: 'Kitchen', desc: 'remodeled kitchen with navy cabinets and tile', label: 'Kitchen: Navy cabinets with a tile backsplash', tags: 'kitchen remodel navy cabinets tile' },
  // Studio and design renders
  { id: 'studio-samples', src: 'marbel.jpg', project: 'studio', town: 'Grand Rapids', type: 'studio', cat: 'Other', tags: 'countertop samples quartz marble selections' },
  { id: 'yard-sign', src: 'guide-yard-sign.jpg', project: 'studio', town: 'West Michigan', type: 'studio', cat: 'FullFront', tags: 'sign brand' },
];
const photo = id => PHOTOS.find(p => p.id === id);
const photoSrc = id => { const p = photo(id); return p ? IMG + p.src : id; };

/* Room groups: the same 12 categories the Spaces photo sorter uses, so sorted Drive folders map straight in. */
const CATS = [
  ['FullFront', 'Front'], ['ExtFrontEntrance', 'Front entry'], ['OtherAngles', 'Outside & back'], ['Aerial', 'From above'],
  ['IntFrontEntrance', 'Entry'], ['LivingAreas', 'Living spaces'], ['Kitchen', 'Kitchen'], ['Mudroom', 'Mudroom & laundry'],
  ['MasterBath', 'Primary bath'], ['SecondaryBaths', 'Bathrooms'], ['Bedrooms', 'Bedrooms'], ['Other', 'More'],
];
const ROOMS = Object.fromEntries(CATS);
const KINDS = { custom: 'Custom homes', addition: 'Additions & pool houses', remodel: 'Remodels' };

/* The houses on Our Projects. Public names only, never client names or addresses.
   Order (Tim, Dec 21 2026): best homes first. The Thornapple River home leads (Tim's pick), then full photo sets before short ones,
   and the catch-all groups (Pool House, Remodel highlights, More Spaces homes) last. */
let PROJECTS = [
  // place: an optional fuller location line shown instead of the town (Tim, Dec 21 2026).
  { id: 'thornapple-river-craftsman', name: 'Thornapple River Craftsman', town: 'Ada', place: 'Thornapple River, Ada', kind: 'custom', cover: 'lakefront-front' },
  { id: 'fennville-cottage', name: 'Fennville Cottage', town: 'Fennville', kind: 'custom', cover: 'fennville-patio' },
  { id: 'modern-farmhouse', name: 'Modern Farmhouse', town: 'Lake Allegan', kind: 'custom', cover: 'farm-front' },
  { id: 'holland-cottage', name: 'Holland Cottage', town: 'Holland', kind: 'custom', cover: 'holland-wide' },
  { id: 'lowell-contemporary', name: 'Lowell Contemporary', town: 'Lowell', kind: 'custom', cover: 'lowell-front', video: 'lowell-inside' },
  { id: 'south-haven-living', name: 'South Haven Living', town: 'South Haven', kind: 'custom', cover: 'southhaven-front' },
  { id: 'spring-lake', name: 'Spring Lake', town: 'Spring Lake', kind: 'custom', cover: 'springlake-front', video: 'springlake' },
  { id: 'muskegon-dune', name: 'Muskegon Dune', town: 'Muskegon', kind: 'custom', cover: 'muskegon-front' },
  { id: 'pool-house', name: 'Pool House', town: 'West Michigan', kind: 'addition', cover: 'pool-wide' },
  { id: 'remodels', group: true, name: 'Remodel highlights', town: 'West Michigan', kind: 'remodel', cover: 'remodel-kitchen' },
  { id: 'more-work', group: true, name: 'More Spaces homes', town: 'West Michigan', kind: 'custom', cover: 'wooded-drive' },
];
const project = id => PROJECTS.find(p => p.id === id);
const photosOf = id => PHOTOS.filter(p => p.project === id).sort((a, b) => CATS.findIndex(c => c[0] === a.cat) - CATS.findIndex(c => c[0] === b.cat));
const projName = p => (project(p.project) || {}).name || '';

/* Color themes. Brand colors first. */
const THEMES = {
  heritage: { name: 'Heritage', note: 'Navy, linen and gold. The brand guide look.', bg: '#F8F5EF', alt: '#EEE8DD', ink: '#20385A', soft: '#4A5D78', accent: '#B7942F', accentInk: '#765C17', deep: '#20385A', onDeep: '#EEE8DD', line: '#D9D0BF', dark: false },
  harbor: { name: 'Harbor Night', note: 'Deep Harbor blue with warm sand. Moody and rich.', bg: '#00293B', alt: '#06354A', ink: '#EEE8DD', soft: '#BFC9CF', accent: '#C8A96F', accentInk: '#D9BE86', deep: '#001D2A', onDeep: '#EEE8DD', line: '#1C4A5E', dark: true },
  lakeshore: { name: 'Lakeshore', note: 'Bright white with Lake Blue. Fresh and airy.', bg: '#FFFFFF', alt: '#EDF2F9', ink: '#20385A', soft: '#4F6683', accent: '#6893CC', accentInk: '#3E6BA6', deep: '#20385A', onDeep: '#F4F7FB', line: '#D5DEEA', dark: false },
  gallery: { name: 'Gallery White', note: 'Clean white and charcoal. Lets the photos lead.', bg: '#FFFFFF', alt: '#F3F2EF', ink: '#232A31', soft: '#5B636B', accent: '#B7942F', accentInk: '#86691C', deep: '#232A31', onDeep: '#F3F2EF', line: '#E2E0DB', dark: false },
  sand: { name: 'Warm Sand', note: 'Warm Sand and navy. Cozy and inviting.', bg: '#F4EDE0', alt: '#E8DAC0', ink: '#20385A', soft: '#5A5446', accent: '#B7942F', accentInk: '#6A5113', deep: '#2E3B4E', onDeep: '#F4EDE0', line: '#D8C6A4', dark: false },
};

/* Font pairs. Headline, body, small accent text. Google Fonts stand in for the brand fonts. */
const FONTS = {
  brand: { name: 'Brand', note: 'Closest free match to the brand guide', head: "'Bodoni Moda', 'Barton Modern D', Didot, serif", body: "'Montserrat', sans-serif", accent: "'Montserrat', sans-serif", load: 'Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400&family=Montserrat:ital,wght@0,400;0,500;0,600;1,400' },
  editorial: { name: 'Soft editorial', note: 'Elegant and light, like a magazine', head: "'Cormorant Garamond', serif", body: "'Lato', sans-serif", accent: "'Lato', sans-serif", load: 'Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Lato:wght@400;700' },
  modern: { local: true, name: 'Modern clean', note: 'Simple and current', head: "'Jost', sans-serif", body: "'Jost', sans-serif", accent: "'Jost', sans-serif", load: 'Jost:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500' },
  classic: { name: 'Timeless', note: 'Traditional and easy to read', head: "'Libre Baskerville', serif", body: "'Source Sans 3', sans-serif", accent: "'Source Sans 3', sans-serif", load: 'Libre+Baskerville:ital@0;1&family=Source+Sans+3:wght@400;600' },
  bold: { name: 'Bold display', note: 'Strong headlines with presence', head: "'Playfair Display', serif", body: "'Raleway', sans-serif", accent: "'Raleway', sans-serif", load: 'Playfair+Display:ital,wght@0,500;0,700;1,500&family=Raleway:wght@400;500;600' },
};

const LOGOS = {
  horizontal: { name: 'Side by side', file: 'logo-horizontal' },
  stacked: { name: 'Stacked', file: 'logo-stacked' },
  badge: { name: 'Round badge', file: 'badge' },
  icon: { name: 'House icon only', file: 'logo-icon' },
};

/* Home page sections, in the order from the client doc. Hero always stays first, footer always last. */
const SECTIONS = {
  trust: 'Why families choose us',
  intro: 'Who we are',
  paths: 'Big photo buttons',
  featured: 'Featured homes',
  process: 'Our 5-step process',
  video: 'Client video & reviews',
  convictions: 'What we believe',
  studio: 'Design Studio',
  awards: 'Award & ratings',
  blog: 'From the blog',
  contact: 'Contact us',
};

/* Ways the home page can speak. Each voice has its own words in DEFAULT_CONTENT.voice. */
const VOICES = {
  you: { name: 'Talks to you', note: 'Speaks right to the visitor: “we build your home around the way you live.”' },
  story: { name: 'Our story', note: 'Warm and personal, about the Spaces team.' },
  facts: { name: 'Straight facts', note: 'Professional and to the point.' },
  simple: { name: 'Let the photos talk', note: 'Very few words. The pictures do the selling.' },
};

/* Background videos for the top of the home page (cut from Spaces' own drone footage). */
const VIDEOS = {
  'drone-holland': { name: 'Holland home', place: ['Lakeside home', 'Holland, Michigan'], note: 'Circles a lakeside home and its patio' },
  'holland-lake': { name: 'Holland lakeshore', place: ['Lakeshore flyover', 'Holland, Michigan'], note: 'A slow flight along the water' },
  springlake: { name: 'Spring Lake', place: ['Family home', 'Spring Lake, Michigan'], note: 'Around a white two-story home' },
  southhaven: { name: 'South Haven', place: ['Porch and deck', 'South Haven, Michigan'], note: 'Front porch to back deck' },
  'lowell-inside': { name: 'Inside in Lowell', place: ['Inside the Lowell Contemporary', 'Lowell, Michigan'], note: 'Living room, dining and kitchen' },
};

/* What the top of the home page leads with. Picking one swaps in a matching set of photos. */
const SPOTLIGHTS = {
  all: { name: 'A bit of everything', clip: 'drone-holland', photos: ['fennville-patio', 'farm-front', 'holland-wide', 'pool-wide', 'farm-living', 'muskegon-front'] },
  custom: { name: 'Custom homes', clip: 'springlake', photos: ['farm-front', 'fennville-patio', 'holland-wide', 'muskegon-front', 'lowell-front', 'southhaven-front'] },
  lake: { name: 'Lakeshore living', clip: 'holland-lake', photos: ['holland-wide', 'muskegon-deck', 'muskegon-front', 'muskegon-living', 'lakefront-front', 'southhaven-wide'] },
  inside: { name: 'Inside the homes', clip: 'lowell-inside', photos: ['farm-living', 'fennville-living2', 'farm-kitchen', 'lowell-kitchen2', 'southhaven-loft', 'fennville-dining'] },
  remodel: { name: 'Remodels & additions', clip: 'southhaven', photos: ['remodel-kitchen', 'pool-house', 'remodel-shower', 'sunroom', 'remodel-mud', 'pool-living'] },
};

/* Defaults follow Tim Lamson's "1st Pass Items" version (2026-10-28). */
const DEFAULT_SETTINGS = {
  theme: 'gallery',
  fonts: 'modern',
  logo: 'stacked',
  textSize: 'normal',
  corners: 'square',
  motion: 'full',
  heroMode: 'video',
  heroPhotos: ['holland-wide', 'muskegon-deck', 'muskegon-front', 'muskegon-living', 'lakefront-front', 'southhaven-wide'],
  heroVideo: '',
  heroClip: 'mix',
  clipStart: 'random',
  navClick: 'hub',
  headings: 'accent',
  projectView: 'folders',
  stickyContact: 'on',
  linkStyle: 'buttons',
  clientVideo: '',
  voice: 'you',
  spotlight: 'lake',
  homeOrder: ['trust', 'awards', 'intro', 'paths', 'featured', 'process', 'video', 'convictions', 'studio', 'blog', 'contact'],
  homeHidden: [],
};

const DEFAULT_CONTENT = {
  biz: {
    name: 'Spaces Designer Homes', phone: '616-682-7119', email: 'info@spacesdesignerhomes.com',
    street: '3624 29th St SE, #A', city: 'Grand Rapids, Michigan 49512',
    facebook: 'https://www.facebook.com/SpacesDesignerHomes', instagram: 'https://instagram.com/spacesdesignerhomes',
    /* YouTube channel, created Dec 17 2026. Linked in the footer and listed in the business data (sameAs). */
    youtube: 'https://www.youtube.com/@SpacesDesignerHomes',
    /* Review profiles, from Tim (2026-12-11). Linked in the footer and on service pages, and listed in the business data (sameAs). */
    google: 'https://maps.google.com/?cid=7262610446934616855',
    houzz: 'https://www.houzz.com/professionals/home-builders/spaces-designer-homes-pfvwus-pf~1328835244',
    bbb: 'https://www.bbb.org/us/mi/grand-rapids/profile/custom-home-builder/spaces-designer-homes-0372-38265655',
  },
  hero: {
    kicker: 'Custom design-build homes, additions and remodels in West Michigan',
    title: 'Your Vision. Our Masterpiece.',
    button: 'Start your home',
    button2: 'See our homes',
  },
  /* The same page in four voices. Pick one in the cog (Words). Each can be edited on the page. */
  voice: {
    you: {
      sub: "You've pictured this home for years. We'll help you build it, from the first sketch to the day you get your keys.",
      button: 'Start your home',
      introTitle: 'We build your home around the way you actually live.',
      introBody: "You bring the vision: the saved photos, the someday list, the way your family really uses a kitchen. We bring one team that listens first, puts real numbers on every choice, and stays with you long after move-in. You don't need to be a building expert. You just need to be well informed—and we make sure you always are.",
      pathsTitle: 'What are you envisioning?',
      processTitle: "Here's how we'll build it together",
      processBody: "Five steps, one team. Before we break ground, you'll know what your home will look like, feel like and cost.",
      contactTitle: 'Tell us about your home',
      contactBody: "A conversation, not a sales pitch. Tell us what you're picturing and we'll reach out to set up a time to talk.",
    },
    story: {
      sub: 'Custom homes, additions and remodels in West Michigan.',
      button: 'Start your home',
      introTitle: 'We build homes for the way you actually live.',
      introBody: "We're a West Michigan team, not a volume builder. From the first conversation at our Design Studio to the day you get your keys, the same people walk every step with you. The homes on this page are real Spaces homes, built for families who knew what they wanted and trusted us to get it right, including the parts behind the walls.",
      pathsTitle: 'Where would you like to start?',
      processTitle: 'How building with us works',
      processBody: 'Five steps, one team. By the time we break ground, you already know what your home will look like, feel like and cost.',
      contactTitle: 'Let’s talk about your home',
      contactBody: 'A conversation, not a sales pitch. Tell us what you have in mind and we will be in touch.',
    },
    facts: {
      sub: 'A boutique custom builder serving Grand Rapids and the Lakeshore since 2017.',
      button: 'Schedule a consultation',
      introTitle: 'Design and construction under one roof.',
      introBody: 'Spaces Designer Homes designs and builds fully custom homes, additions and remodels across West Michigan. An in-house designer, our own showroom and one dedicated team handle design, budgeting, selections and construction, so every decision is settled before we break ground. Every photo on this page is a finished Spaces project.',
      pathsTitle: 'Our services',
      processTitle: 'Our five-step process',
      processBody: 'Vision, Plan & Budget, Guided Selections, Construction and Keyholder. One team carries your project through every phase.',
      contactTitle: 'Schedule a consultation',
      contactBody: 'Tell us about your project and timeline. We will follow up to set up a first meeting.',
    },
    simple: {
      sub: 'Custom homes. Additions. Remodels.',
      button: 'Start your home',
      introTitle: 'Custom means custom.',
      introBody: 'Every home here was designed and built by one Spaces team, for one family.',
      pathsTitle: 'Explore',
      processTitle: 'Five steps. One team.',
      processBody: 'You will know what your home looks like and costs before we break ground.',
      contactTitle: 'Let’s talk.',
      contactBody: 'Tell us what you are picturing.',
    },
  },
  intro: {
    photo: 'farm-kitchen',
    caption: 'Modern Farmhouse kitchen, built by Spaces',
  },
  trust: {
    items: [
      { icon: 'build', title: 'One team, start to finish', text: 'The people who design your home are the people who build it.' },
      { icon: 'plan', title: 'Real numbers first', text: 'Your price reflects decisions you made, not assumptions someone buried.' },
      { icon: 'home', title: 'Built on referrals', text: 'Spaces since 2017, led by a builder working in West Michigan since 2010. We grow mostly by word of mouth.' },
      { icon: 'key', title: 'Keyholder care', text: 'Seasonal check-ins and a direct line for as long as you own your home.' },
    ],
  },
  paths: {
    title: 'Where would you like to start?',
    items: [
      { key: 'custom', label: 'Custom Homes', text: 'Built from your ideas, start to finish', photo: 'farm-front', route: 'custom-homes' },
      { key: 'additions', label: 'Additions', text: 'More room, without moving', photo: 'pool-house', route: 'additions' },
      { key: 'remodel', label: 'Remodeling', text: 'Kitchens, baths and whole homes', photo: 'remodel-kitchen', route: 'remodeling' },
      { key: 'projects', label: 'Our Projects', text: 'Search every home we have shared', photo: 'fennville-dining', route: 'projects' },
      { key: 'studio', label: 'Design Studio', text: 'Pick every finish in one place', photo: 'studio-samples', route: 'studio' },
      { key: 'team', label: 'Meet the Team', text: 'The people who will build with you', photo: 'farm-entry', route: 'team' },
    ],
  },
  featured: {
    title: 'Homes we have built',
    body: 'Recent Spaces homes along the lakeshore and around Grand Rapids.',
    items: ['fennville-patio', 'farm-front', 'springlake-front', 'pool-house', 'lowell-front', 'holland-front', 'southhaven-front', 'muskegon-front'],
  },
  process: {
    title: 'How building with us works',
    body: 'Five steps, one team. By the time we break ground, you already know what your home will look like, feel like and cost.',
    steps: [
      { title: 'Vision', text: 'We get to know your goals, your lot and your budget, then map out the road ahead before you commit to anything.' },
      { title: 'Plan & Budget', text: 'Our designers turn your ideas into a home with 2D and 3D plans, and put real numbers behind every choice.' },
      { title: 'Guided Selections', text: 'Usually two to three selection meetings: exterior choices after you sign, then two interior meetings after groundbreaking. In our Design Studio, or we bring samples to you.' },
      { title: 'Construction', text: 'About 6 to 8 months from groundbreaking to move-in. A whole team, not one project manager, keeps it moving, and you are welcome on site the whole way.' },
      { title: 'Keyholder', text: 'Move-in is not goodbye. A 12-month warranty, seasonal check-ins, a one-year walkthrough and a direct line to the people who built your home.' },
    ],
  },
  video: {
    title: 'Hear it from our homeowners',
    caption: 'Client story video',
    poster: 'fennville-living',
  },
  reviews: [
    { name: 'G. Makowske', text: 'Fabulous experience from beginning to end. House was on budget, on time and is beautiful! We are 100% satisfied and will use them again.' },
    { name: 'D. Prahl', text: 'Building a new home from scratch can feel overwhelming, but the team at Spaces made the process pleasurable. Oh, and they finished ahead of schedule!' },
    { name: 'J. Black', text: 'Their versatile team listens to your family’s wants and needs, then offers creative ideas to help make the home of your dreams real. We couldn’t be happier.' },
    { name: 'S. Soderberg', text: 'Not only did they build a beautiful home, they made the process easy, timely and within budget. True professionals.' },
    { name: 'V. Hughes', text: 'It feels like a dream… but our dream came true. Thank you Spaces Designer Homes and the entire team, our home is perfect!' },
    { name: 'R. and V. H.', text: 'Spaces has the best team on board, from the front lines on site work to everyone keeping everything within budget, and the best communication. Everyone we met during the build became like family.' },
    { name: 'R. Martemucci', text: 'We really enjoyed working with Spaces to remodel our home. We referred them to our friends!' },
    { name: 'J. Lynn', text: 'Beth is the best to work with. So incredibly helpful and inspiring. Highly recommend.' },
  ],
  convictions: {
    title: 'What we believe',
    photo: 'fennville-porch',
    items: [
      { title: 'Your vision', text: 'We listen first and ask the questions others skip. Then we build exactly what you pictured.' },
      { title: 'Old-fashioned respect', text: 'You are a person before you are a project. Homeowners, trades and teammates all get the same care.' },
      { title: 'Our word', text: 'We only make promises we intend to keep. If something goes wrong, you hear it from us first.' },
      { title: 'Plainspoken', text: 'Direct, complete and early. No builder jargon. Clear words are a form of respect.' },
      { title: 'Honest work', text: 'Framing, waterproofing and mechanicals get the same care as the parts that get photographed.' },
      { title: 'Stewardship', text: 'A home is one of the biggest trusts a family can give. We treat it that way.' },
    ],
  },
  studio: {
    title: 'The Spaces Design Studio',
    body: 'Our Grand Rapids Design Studio is where your home stops being an idea. Sit down with our in-house Design Consultant, touch real samples and choose cabinets, counters, floors, tile and lighting, often in a single day.',
    button: 'Visit the Design Studio',
    photo: 'studio-samples',
  },
  blogTeaser: { title: 'From the blog', body: 'Straight answers about building in West Michigan, written by the people who build here.' },
  contact: {
    title: 'Let’s talk about your home',
    body: 'A conversation, not a sales pitch. Tell us what you have in mind and we will be in touch.',
    button: 'Send message',
  },
  footer: {
    blurb: 'Custom design-build homes, additions and remodels across Grand Rapids and the West Michigan lakeshore.',
    tagline: 'Your Vision.  Our Masterpiece.',   // two spaces after "Vision." (Tim's rule); .ftr-tag keeps both visible
  },
  pages: {
    /* Service pages (rewritten 2026-12-11 from the Elite Strategies review, with Tim).
       body = the one-sentence answer at the top. sections = short headed blocks. faq = the page's own questions
       (also sent to search engines as questions and answers, so keep them word for word what the page shows). */
    custom: {
      title: 'Custom Homes by Spaces Designer Homes in Grand Rapids and West Michigan', lead: 'A home built around you, not a plan you have to squeeze into.',
      photo: 'farm-front',
      body: 'Spaces Designer Homes is a custom design-build home builder in Grand Rapids, Michigan. One in-house team listens to your vision, designs your home to your specifications, prices it and builds it, from Grand Rapids to the lakeshore.',
      more: 'Whether you have ideas in your head, a few saved photos or a full plan, our in-house team turns it into 2D and 3D drawings, so you can see your vision come to life before a single board is cut. You choose every finish with our in-house Design Consultant at our Grand Rapids Design Studio. One team stays with you from the first meeting to move-in, and our direct-source pricing means no middleman markups and no surprise fees.',
      points: ['In-house design with 2D and 3D models', 'Real pricing before you commit', 'One team from first meeting to move-in', 'Keyholder care for as long as you own the home'],
      sections: [
        { h: 'What does a custom home cost in West Michigan?', p: 'A nicely appointed 3,000 square foot custom home runs about $750,000 all-in, plus whatever lot you ultimately select. That covers design, site work and finishes. We do not price by the square foot. We quote each home on what your family needs, design selections are included in the build price, and there is no minimum budget. Talk to a lender before design starts so you know what you can qualify for.' },
        { h: 'How long does it take to build?', p: 'About 6 to 8 months from groundbreaking to move-in, plus time up front for design and selections. A typical permit takes about 30 days. Extra large homes take longer.' },
        { h: 'Have a homesite, or still looking?', p: 'We will look at a lot with you before you buy it, at no charge. A well typically costs about $8,000 to $10,000 and a regular septic system about $12,000 to $15,000. Lakefront, dune and wetland lots can be harder and cost more to permit, and we tell you that up front.' },
        { h: 'After you move in', p: 'Every new Spaces home comes with a 12-month warranty. Our Keyholder Program adds seasonal check-ins, a one-year walkthrough and a direct line to the people who built your home, for as long as you own it.' },
      ],
      faq: [
        { q: 'Can you build on a lot I already own?', a: 'Yes. We will walk it with you and tell you what it means for the design and the budget.' },
        { q: 'Can I bring my own plans?', a: 'Yes. Bring saved photos, a sketch or a full plan, and we will build from where you are.' },
        { q: 'Do you charge by the square foot?', a: 'No. A resale home can be priced by the square foot because everything in it is already built and chosen. A new custom home is not, until you make your selections, so a per-square-foot number would only be a guess. We quote each home on what your family needs and break it down in plain numbers.' },
      ],
      galleryTitle: 'Inside our custom homes', galleryNote: 'A few rooms from homes we designed and built.',
      gallery: ['fennville-island', 'farm-living', 'lowell-kitchen', 'southhaven-loft', 'farm-bath', 'muskegon-living'],
    },
    additions: {
      title: 'Home Additions in Grand Rapids and West Michigan', lead: 'Love where you live, just need more of it?',
      photo: 'pool-wide',
      body: 'Spaces Designer Homes designs and builds home additions across Grand Rapids and the West Michigan lakeshore: sunrooms, primary suites, bigger kitchens, bathrooms, garages, porches and pool houses, made to look like they were always there.',
      more: 'We design additions that match your rooflines, materials and the feel of your home. Our in-house designers show you the addition in 2D and 3D before anything is built, and the same team that designs it builds it. That is design-build, and it means no surprises between the drawing and the job site.',
      points: ['Designs that match your home', 'Sunrooms, suites, garages, bathrooms and pool houses', 'Depending on magnitude and complexity, a clear plan for living at home during the build', 'Permits and inspections handled for you'],
      sections: [
        { h: 'What does a home addition cost?', p: 'Every addition is quoted on its own, because cost depends on the size, structure and finishes. There is no minimum budget. You get real numbers before you commit, and you approve every selection and its price before we order it.' },
        { h: 'Living at home during the build', p: 'We plan the build around your family’s life and walk you through it before we start: which rooms are affected, when, and for how long. Victoria Willis handles permits and inspections. A typical permit takes about 30 days.' },
        { h: 'What we add on', list: ['Sunrooms and porches', 'Primary suites', 'Kitchen expansions', 'Bathrooms', 'Garages', 'Pool houses, including a standalone pool house'] },
      ],
      faq: [
        { q: 'Do you build standalone buildings?', a: 'Yes. We have built a standalone pool house, and we design it to match the main home.' },
        { q: 'Will the addition match my house?', a: 'That is the goal of every addition we design: the same rooflines, materials and feel, so it looks like it was always there.' },
        { q: 'Can we live at home during the addition?', a: 'It depends on the size of the addition. We walk you through it before we start, so you know which rooms are affected and for how long.' },
        { q: 'Do you handle the permits?', a: 'Yes. Permits and inspections are handled for you.' },
      ],
      galleryTitle: 'Additions we have built', galleryNote: 'Pool houses, sunrooms and porches made to match the home.',
      gallery: ['pool-house', 'pool-living', 'sunroom', 'pool-deck', 'fennville-porch', 'lowell-porch'],
    },
    remodel: {
      title: 'Remodeling in Grand Rapids and West Michigan', lead: 'Life changes. Your home can change with it.',
      photo: 'remodel-kitchen',
      body: 'Spaces Designer Homes is a design-build remodeling company in Grand Rapids. We plan, design and build kitchens, baths, basements and whole-home renovations start to finish, with our in-house Design Consultant for every selection.',
      more: 'From one bathroom to a whole home, we plan and build remodels start to finish. Our in-house Design Consultant helps you choose every material at our Grand Rapids Design Studio, you see the result in 3D before work starts, and we are honest about what it costs before we begin. Prefer to do some of it yourself? We will gladly follow your lead.',
      points: ['Kitchens and baths', 'Basements and fireplaces', 'Laundry rooms, mudrooms and pantries', 'Whole-home renovations', 'Our in-house Design Consultant for every selection'],
      sections: [
        { h: 'What do remodels cost?', p: 'Every job is quoted on its own, because no two homes or wish lists are alike. You get clear numbers before we start, and you approve every choice and its price before we order it. There is no minimum budget, and we remodel at all price points.' },
        { h: 'How a Spaces remodel works', steps: [
          { t: 'Bring your ideas.', p: 'Saved photos, a Pinterest board or just a feeling.' },
          { t: 'See it in 3D.', p: 'Walk through a model of your rooms before anything is torn out.' },
          { t: 'Hold the real thing.', p: 'Cabinets, counters, floors, tile and lighting, all in one room at the Design Studio.' },
          { t: 'Sign off with confidence.', p: 'You approve every choice and its price before we order a thing.' },
        ] },
      ],
      faq: [
        { q: 'Is there a minimum budget?', a: 'No. We take on kitchens, baths and whole-home renovations at all price points.' },
        { q: 'Can I do some of the work myself?', a: 'Yes. Tell us what you want to handle and we will plan around it.' },
        { q: 'Do you remodel homes you did not build?', a: 'Yes. Most of our remodels are in homes built by someone else, and we remodel homes no matter who built them.' },
      ],
      galleryTitle: 'Recent remodels', galleryNote: 'Kitchens, baths, mudrooms and more.',
      gallery: ['remodel-kitchen', 'remodel-bath', 'remodel-shower', 'remodel-mud', 'remodel-laundry', 'remodel-pantry'],
    },
    designbuild: {
      title: 'Custom Design-Build in Grand Rapids and West Michigan', lead: 'One team designs your home and builds it.',
      photo: 'lowell-front',
      body: 'Spaces Designer Homes is a design-build company in Grand Rapids, Michigan: one team designs your home and builds it. A Project Developer, our Design Consultant and our construction team work together, so the plan, the price and the build line up before we break ground.',
      more: 'In the traditional route, you hire a draftsman or architect to draw plans, then send those plans out to builders for bids. If the bids come in over budget, the plans go back to the drawing board. With design-build, one company handles both design and construction, under one agreement. You have one team responsible for the whole home, and the price is checked against the design as it takes shape, not after.',
      points: ['One agreement for design and construction', 'Real numbers while you design', 'Selections in our own Design Studio', 'One team to the keys and after'],
      sections: [
        { h: 'Why it works for custom homes, additions and remodels', list: [
          'No handoff gap. The people who draw your home work side by side with the people who build it.',
          'Real numbers while you design. A Project Developer puts your project together, from where the house sits on your lot to the blueprint, and gets it ready for a clear quote.',
          'Selections in one place. You choose cabinets, counters, floors, tile and lighting with our in-house Design Consultant (included with each project), or your own designer if you prefer, at our Grand Rapids Design Studio, and approve every choice and its price before we order a thing.',
          'One team to the keys and after. The Keyholder Program keeps the people who built your home a phone call away for as long as you own it.',
        ] },
        { h: 'Who is on your team', list: [
          'Founder and Owner: personally involved in every project',
          'Sales & Marketing: your first conversation, and glad to answer your questions about building with us',
          'Project Developer: where the house sits on your lot, the blueprint and the design, ready for a clear quote',
          'Design Consultant: every finish in the Design Studio',
          'Permits and Inspections: the paperwork right so your build keeps moving',
          'Construction Superintendent: on schedule, on budget and right behind the walls',
        ] },
        { h: 'What it costs', p: 'A nicely appointed 3,000 square foot custom home in West Michigan runs about $750,000 all-in, plus whatever lot you ultimately select. That covers design, site work and finishes. We do not price by the square foot, design selections are included, and there is no minimum budget. Additions and remodels are quoted by the project.' },
        { h: 'Only need plans?', p: 'If you only want plans, our design-only blueprints are priced per project based on size and complexity, with two revisions included. Need an architect’s stamped drawings? We arrange that for you, too.' },
      ],
      faq: [
        { q: 'Do I need to hire my own designer?', a: 'Each project includes our in-house Design Consultant, but we’ll gladly work with the Interior Designer of your choice, as well.' },
        { q: 'Are design and construction under one agreement?', a: 'Yes. One agreement covers the design and the build, with one team responsible for both.' },
        { q: 'How is design-build different from hiring a general contractor?', a: 'A general contractor usually builds from plans someone else drew. A design-build firm like Spaces designs the home and builds it, so one team answers for both.' },
        { q: 'How long does it take?', a: 'About 6 to 8 months from groundbreaking to move-in for a fully custom home, plus time up front for design and selections.' },
      ],
      galleryTitle: 'Designed and built by Spaces Designer Homes', galleryNote: 'Homes our team drew, priced and built.',
      gallery: ['farm-living', 'fennville-island', 'lowell-kitchen', 'pool-house', 'remodel-kitchen', 'southhaven-loft'],
    },
    /* Lake homes page (Dec 21 2026, Tim approved the page; HubSpot AEO recommendation for "lake homes West Michigan").
       Only real Spaces homes on or by the water, with what each lot needed. State rules checked against EGLE's own pages
       (wetlands, inland lakes and streams, soil erosion, critical dunes, high risk erosion areas) on Dec 21 2026.
       South Haven Living is left out on purpose: that lot is not on the water. */
    lake: {
      title: 'Custom Lake Homes in West Michigan', lead: 'Designed for the view. Built for the homesite.',
      photo: 'thornapple-great-room-2',   // Tim's pick (Dec 21): great room over the Thornapple River, no telephone pole
      body: 'Spaces Designer Homes is a full-service design-build partner for custom lake homes in West Michigan. We walk the lot with you before you buy, design the home around your views and the site, handle the permits and build it with one in-house team, from contract through completion.',
      more: 'Lake lots are not like other lots. Slope, shoreline, wetlands, dunes, soil and setbacks all shape where a home can sit and what it costs. We have built on Muskegon Lake, Spring Lake, Lake Allegan and the Thornapple River, and across the street from Lake Macatawa, so we know what to check first, and we tell you what we find up front.',
      points: ['A lot walk before you buy, at no charge', 'A home designed around your views and your homesite', 'Permits and inspections handled for you', 'One team from contract through completion'],
      sections: [
        { h: 'Spaces homes on the water', homes: [
          { project: 'muskegon-dune', where: 'on Muskegon Lake', p: 'A modern home on top of a dune, with a lake-view deck and tall lake-view windows. The lot falls outside the state’s Critical Dune Area, so no state dune permit was needed.' },
          { project: 'spring-lake', where: 'on Spring Lake', p: 'A white two-story home rebuilt on the existing foundation, which kept the original setbacks. We pulled a soil erosion permit for the shoreline.' },
          { project: 'modern-farmhouse', where: 'on Lake Allegan', p: 'A white modern farmhouse on well and septic. We used the lot’s natural slope for a walkout lower level, and the permit stayed simple.' },
          { project: 'thornapple-river-craftsman', where: 'on the Thornapple River in Ada', p: 'A craftsman home with a two-story great room, a sunroom and a lower-level family room that all look out over the river.' },
          { project: 'holland-cottage', where: 'across the street from Lake Macatawa', p: 'We took down an older house in Park Township and built this cottage in its place. That close to the lake, a soil erosion permit came with the job.' },
        ] },
        { h: 'How we build your lake home', steps: [
          { t: 'Walk the lot first.', p: 'Before you buy, we walk it with you at no charge. We read the survey for width, depth and the building envelope, and look at the slope, signs of wetlands and how utilities reach the lot.' },
          { t: 'Design around the water.', p: 'Our in-house team draws your home in 2D and 3D around your views, the slope and the setbacks, so you see it before a single board is cut.' },
          { t: 'Choose every finish.', p: 'Pick cabinets, counters, floors, tile and lighting with our in-house Design Consultant at the Design Studio in Grand Rapids, and approve every choice and its price before we order it.' },
          { t: 'Get the permits right.', p: 'Victoria Willis handles permits and inspections. A typical permit takes about 30 days. Lakefront, dune and wetland lots take longer, and we plan for that from the start.' },
          { t: 'Build with one team.', p: 'Our Construction Superintendent keeps the build on schedule and on budget, about 6 to 8 months from groundbreaking to move-in, and the Keyholder Program keeps us close after you get the keys.' },
        ] },
        { h: 'What the State of Michigan regulates near the water', p: 'These rules come from Michigan’s Department of Environment, Great Lakes, and Energy (EGLE). Townships, zoning and the county health department add their own, and we check every one for your lot.', list: [
          'Wetlands within 1,000 feet of Lake Michigan, or within 500 feet of an inland lake, river or stream, are regulated by the state.',
          'Dredging or filling below the ordinary high water mark of an inland lake or stream needs a state permit, and so does a permanent dock left in all year.',
          'An earth change within 500 feet of a lake or stream typically needs a soil erosion permit, whatever its size.',
          'Building a house, driveway, septic system or retaining wall in a Lake Michigan Critical Dune Area needs a state permit. The state allows 30 days to confirm the application is complete and 60 days to decide, or 90 days with a public hearing.',
          'In a Lake Michigan High Risk Erosion Area, a new home needs a state permit and must sit back far enough for 30 or 60 years of projected erosion.',
        ] },
        { h: 'What a lake home costs', p: 'A nicely appointed 3,000 square foot custom home in West Michigan runs about $750,000 all-in, plus whatever lot you ultimately select. Lakefront, dune and wetland lots can be harder and cost more to permit, and we tell you that up front. A well typically costs about $8,000 to $10,000 and a regular septic system about $12,000 to $15,000. We do not price by the square foot, design selections are included, and there is no minimum budget.' },
      ],
      faq: [
        { q: 'Do you build lake homes in West Michigan?', a: 'Yes. Spaces has designed and built homes on Muskegon Lake, Spring Lake, Lake Allegan and the Thornapple River, and across the street from Lake Macatawa in Holland. One in-house team handles the design, the permits and the build.' },
        { q: 'Will you look at a lake lot before I buy it?', a: 'Yes. We walk a lot with you before you buy it, at no charge, and tell you what it means for your design and your budget.' },
        { q: 'Do lake lots take longer to permit?', a: 'Often. A typical permit takes about 30 days. Lakefront, dune and wetland lots can take longer and cost more, because they involve protected areas the State of Michigan regulates.' },
        { q: 'Do I need a state permit for a dock or seawall?', a: 'A permanent dock left in all year needs a permit from the State of Michigan (EGLE). A seasonal private dock usually does not, if it meets the state’s conditions. Work at the water’s edge, such as a seawall, can need a state permit too.' },
        { q: 'Can you build a walkout lower level on a lake lot?', a: 'Often, yes. On Lake Allegan we used the lot’s natural slope for a walkout lower level. A walkout can cost more, because the walkout wall is framing, siding, doors and windows instead of a poured concrete wall.' },
        { q: 'How long does it take to build a lake home?', a: 'About 6 to 8 months from groundbreaking to move-in, plus time up front for design, selections and permits.' },
      ],
      galleryTitle: 'Inside our lake homes', galleryNote: 'Spaces homes on the water, inside and out.',
      gallery: ['muskegon-deck', 'lakefront-front', 'muskegon-living', 'thornapple-sunroom', 'farm-living', 'springlake-front'],
    },
    /* Shared blocks on every service page: proof (written out in words so AI tools can quote it) and the towns we build in. */
    serviceProof: {
      title: 'Why families choose Spaces',
      items: [
        '2026 BBB Torch Award for Ethics winner, named by BBB of Michigan (Category II: 4–15 Employees)',
        'BBB Accredited since 2019 with an A+ rating, and a member of the Home Builders Association',
        'Rated 5.0 stars on Houzz and 4.4 stars on Google',
        'Building in West Michigan since 2017, led by a builder working since 2010, about 8 to 10 homes a year plus additions and remodels',
      ],
    },
    whereTitle: 'Where we build',
    /* Towns: our project towns plus the Google Business Profile service area (from Tim, 2026-12-11). */
    serviceTowns: ['Grand Rapids', 'East Grand Rapids', 'Ada', 'Caledonia', 'Lowell', 'Holland', 'Saugatuck', 'Douglas', 'Fennville', 'Lake Allegan', 'South Haven', 'Grand Haven', 'Spring Lake', 'Norton Shores', 'Muskegon', 'Pentwater', 'Ludington', 'Manistee'],
    serviceCounties: 'Kent County, Ottawa County, Allegan County, Muskegon County, Newaygo County, Oceana County, Mason County, Lake County and Manistee County.',
    whereNote: 'Grand Rapids and the West Michigan lakeshore, from Caledonia to Manistee. Towns with a link have a finished Spaces home you can walk through.',
    studio: {
      title: 'Design Studio', lead: 'Where your home stops being an idea.',
      photo: 'studio-samples',
      body: 'Picking materials at big-box stores is overwhelming. At the Spaces Design Studio you sit down with our in-house Design Consultant, see your home in 3D and hold the real samples in your hands. Many clients choose everything in one visit. Others take it room by room. Either way, nothing is ordered until you sign off.',
      steps: [
        { title: 'Bring your ideas', text: 'Saved photos, a Pinterest board or just a feeling. Every starting point works.' },
        { title: 'See it in 3D', text: 'Walk through a model of your rooms before anything is built.' },
        { title: 'Hold the real thing', text: 'Cabinets, hardware, floors, lighting, counters and tile, all in one room.' },
        { title: 'Sign off with confidence', text: 'You approve every choice and its price before we order a thing.' },
      ],
      designTitle: 'Home design, done in-house',
      designBody: 'Our in-house design team draws your home and builds 2D and 3D models, so you can see it before a single board is cut. If you only want plans, our design-only blueprints are priced per project based on size and complexity, with two revisions included. Need an architect’s stamped drawings? We arrange that for you, too.',
      materials: ['Cabinetry', 'Hardware', 'Flooring', 'Lighting', 'Countertops', 'Tile & backsplash', 'Plumbing fixtures', 'Paint & trim'],
      galleryTitle: 'Finishes from homes we built', galleryNote: 'Cabinets, tile, lighting and counters, the kind of choices you make in the Design Studio.',
      gallery: ['studio-samples', 'farm-island', 'fennville-bath', 'springlake-shower', 'fennville-kitchen', 'farm-mudroom'],
    },
    about: {
      title: 'Our Story', lead: 'Building the home is the beginning of the story, not the end.',
      photo: 'wooded-drive',
      body: 'Spaces Designer Homes built its name by staying flexible through years that closed other builders’ doors, and by never settling on who we could become. What grew out of that is not one person’s brand. It is a team built so no client ever feels a gap, doing the hidden work as carefully as the work you can see, and measuring success by whether a family still loves their home years after the keys change hands.',
      mission: 'We listen with patience, design with purpose and build with conviction. We walk alongside each client from the first conversation, through the day they turn the key, and into the years that follow. We have known some of our homeowners for a decade. We intend to know them for the next one too.',
    },
    university: {
      title: 'Spaces University', lead: 'Coming soon',
      body: 'Free classes and guides for anyone thinking about building or remodeling: how budgets really work, how to pick a lot, what to ask any builder, and more. Leave your email and we will tell you when the first class opens.',
    },
  },
  /* Awards page. Wording from the BBB award photo file (2026-11-18). Ratings from Rocco (2026-11-18).
     Award photos: put the files in assets/img/awards/ and list them in photos as { src, alt }. */
  awards: {
    title: 'Awards & Recognition',
    lead: 'Recognized for the way we do business, not just the homes we build.',
    award: '2026 BBB Torch Award for Ethics winner',
    awardDetail: 'BBB of Michigan, Category II: 4–15 Employees',
    /* Torch wording below: BBB of Michigan approved it as written (Nakia Mills, Dec 17 2026); Tim confirmed it Dec 19. Keep it word for word. */
    awardText: 'We’re honored to share that Spaces Designer Homes has been named a 2026 BBB Torch Award for Ethics winner by BBB of Michigan (Category II: 4–15 Employees).',
    awardJudging: 'The Torch Awards for Ethics aren’t a popularity contest. An independent panel of business, nonprofit and community leaders judges each entry against organizations of similar size. They look at four things:',
    awardCriteria: [
      { name: 'Character', text: 'a leader who sets the tone for ethical behavior' },
      { name: 'Culture', text: 'a workplace built on trust, clear purpose and room to grow' },
      { name: 'Customers', text: 'practices that build honest, lasting relationships, including fixing issues proactively' },
      { name: 'Community', text: 'giving value back to the people and places we serve' },
    ],
    awardClose: 'For a family choosing a design-build firm, that is what ethics looks like day to day. Thank you to our clients, our team and our trade partners.',
    photosTitle: 'From the awards',
    photosNote: 'A photo from the 2026 BBB Torch Awards for Ethics.',
    /* Tim, Dec 21 2026: keep only this photo (the BBB of Michigan backdrop). The solo and stage photos were removed. */
    photos: [
      { src: 'bbb-torch-2026-2-v2.jpg', sm: 'sm/bbb-torch-2026-2-v2.jpg', w: 1600, h: 1200, alt: 'Two women smiling at the Better Business Bureau of Michigan backdrop, one holding the Torch Award for Ethics' },
    ],
    proofTitle: 'Ratings and memberships',
    proof: [
      { big: '5.0', label: 'stars on Houzz' },
      { big: '4.4', label: 'stars on Google' },
      { big: 'BBB', label: 'Better Business Bureau Accredited Member' },
      { big: 'HBA', label: 'Home Builders Association member' },
    ],
    stripText: 'Recognized by the Better Business Bureau for ethics, and rated by the families we build for.',
  },
  /* Town pages (Dec 17 2026): only towns with a finished Spaces home on the site. Words describe what the photos show.
     No client names, addresses or budgets. Add a town here only when a real project there is on Our Projects. */
  areasHub: {
    title: 'Where we build', lead: 'Grand Rapids and the West Michigan lakeshore', photo: 'holland-wide',
    body: 'Spaces Designer Homes designs and builds custom homes, additions and remodels across Grand Rapids and the West Michigan lakeshore. Each town page below shows real Spaces homes built there, with photos you can walk through room by room.',
    otherTitle: 'Other towns with a Spaces home',
    alsoTitle: 'We also build in',
  },
  areas: [
    { id: 'holland', name: 'Holland', towns: ['Holland'],
      townPhotos: ["town-holland"],
      title: 'Custom homes in Holland, Michigan', lead: 'Custom homes, additions and remodels in Holland', photo: 'holland-wide',
      body: 'Spaces Designer Homes designs and builds custom homes, additions and remodels in Holland. One team designs, prices and builds your home, and the same people stay with you from the first conversation to the keys.',
      homes: [{ project: 'holland-cottage', text: 'A white cottage with a navy kitchen island, a linear fireplace on a shiplap wall, a sunroom, a pantry and a mudroom with lockers.', lot: "We took down an older house in Park Township and built this one in its place, across the street from Lake Macatawa. That close to the lake, a soil erosion permit comes with the job." }],
      local: { title: "Building in Holland: what to know", items: [
        { h: "Permits", p: "In the City of Holland, permits come from Community & Neighborhood Services at City Hall. The city says plan review and approval for a new home takes 2 to 4 weeks once it is submitted. Building, electrical, mechanical and plumbing permits are issued separately, and the site plan is checked against the zoning ordinance." },
        { h: "Townships around Holland", p: "Much of the land around the city is in townships, and the rules change from one to the next. Park Township, on the north shore of Lake Macatawa, runs its own Building and Zoning Department. There, a lot in the R-3 single-family district must be at least 15,000 square feet and 90 feet wide, and the R-1 Rural Estate district requires 2 acres. We confirm which township a lot is in before you buy." },
        { h: "Well and septic", p: "Lots without city utilities need well and septic permits from the county health department: the Ottawa County Department of Public Health north of the county line, and the Allegan County Health Department south of it." },
        { h: "Lakeshore and wetlands", p: "Wetlands within 1,000 feet of Lake Michigan, or within 500 feet of an inland lake or stream, are regulated by the State of Michigan. Lake Michigan dune lots may need a state Critical Dune Area permit." },
        { h: "Schools", p: "Holland Public Schools and West Ottawa Public Schools are both part of the Ottawa Area ISD." },
        { h: "Living here", p: "Downtown Holland's sidewalks and streets stay clear in winter. The city heats about 690,000 square feet of them with waste heat from power generation, which it calls the largest publicly owned snowmelt system in North America." },
      ] },
      gallery: ['holland-wide', 'holland-kitchen', 'holland-fire', 'holland-sun', 'holland-mud', 'holland-bath'] },
    { id: 'saugatuck-douglas-fennville', name: 'Saugatuck, Douglas and Fennville', towns: ['Saugatuck', 'Douglas', 'Fennville'],
      townPhotos: ["town-saugatuck"],
      title: 'Custom homes in Saugatuck, Douglas and Fennville', lead: 'Cottage homes around Saugatuck, Douglas and Fennville', photo: 'fennville-patio',
      body: 'Spaces Designer Homes designs and builds custom homes, additions and remodels in Saugatuck, Douglas and Fennville. One team designs, prices and builds your home, and the same people stay with you from the first conversation to the keys.',
      homes: [
        { project: 'fennville-cottage', text: 'A modern cottage with an open vaulted living room, a tile fireplace, a kitchen island with stools, a screened porch, an outdoor shower and a patio with a fire pit.', lot: "This cottage sits in Ganges Township, near Fennville, on its own well and septic. It is far enough from Lake Michigan that it needed no soil erosion permit, and the screened porch and outdoor shower needed nothing special on the permit." },
      ],
      local: { title: "Building in Saugatuck, Douglas and Fennville: what to know", items: [
        { h: "Permits", p: "Each community runs its own permits. The City of Saugatuck and the City of Douglas use Michigan Township Services for building permits and inspections, and in Douglas the first step is a call to the City Planner. Saugatuck Township reviews plans through its own Building and Zoning office. Ganges Township, south of Saugatuck, uses Michigan Township Services. A typical permit takes about 30 days, and lakeshore, dune and wetland lots take longer." },
        { h: "Water and sewer", p: "In the City of Saugatuck, sewer and water come from the Kalamazoo Lake Sewer and Water Authority. Rural lots need a well and septic system from the Allegan County Health Department, which sizes the septic system to the soil, the seasonal high water table, the lot size and the slope." },
        { h: "Dunes and shoreline", p: "Parts of the Lake Michigan shore here are state-designated Critical Dune Area. Building a house, a driveway, a septic system or a retaining wall there needs a permit from the State of Michigan (EGLE), which allows 30 days to confirm the application is complete and 60 days to decide. Shoreline in a High Risk Erosion Area also needs a state permit and a setback." },
        { h: "Wetlands", p: "Wetlands within 1,000 feet of Lake Michigan, or within 500 feet of the Kalamazoo River or another stream or lake, are regulated by the state." },
        { h: "Schools", p: "Saugatuck Public Schools and Fennville Public Schools serve the area, and Hamilton Community Schools serves part of Saugatuck Township." },
        { h: "Living here", p: "Oval Beach, run by the City of Saugatuck, sits among tall dunes where the Kalamazoo River winds into Lake Michigan." },
      ] },
      gallery: ['fennville-patio', 'fennville-side', 'fennville-living2', 'fennville-island', 'fennville-porch', 'fennville-kitchen'] },
    { id: 'spring-lake-grand-haven', name: 'Spring Lake and Grand Haven', towns: ['Spring Lake', 'Grand Haven'],
      title: 'Custom homes in Spring Lake and Grand Haven', lead: 'Custom homes, additions and remodels near Spring Lake', photo: 'springlake-front',
      body: 'Spaces Designer Homes designs and builds custom homes, additions and remodels in Spring Lake and Grand Haven. One team designs, prices and builds your home, and the same people stay with you from the first conversation to the keys.',
      homes: [{ project: 'spring-lake', text: 'A two-story home with white siding and a covered porch, a dining room with a glass pendant chandelier, built-in navy mudroom lockers and a tiled shower.', lot: "This home is in Spring Lake Township, right on Spring Lake. We rebuilt on the existing foundation, which kept the original setbacks, and pulled a soil erosion permit for the shoreline.",
        video: 'https://youtu.be/A0Jl3bUIyLs' }],
      local: { title: "Building in Spring Lake and Grand Haven: what to know", items: [
        { h: "Permits", p: "In Spring Lake Township, the township issues the zoning permit and Michigan Township Services issues the building, electrical, mechanical and plumbing permits. The City of Grand Haven and Grand Haven Charter Township each have their own Building Division. A typical permit takes about 30 days, and lakeshore, dune and wetland lots take longer." },
        { h: "Wetlands", p: "Wetlands within 1,000 feet of Lake Michigan, or within 500 feet of Spring Lake, the Grand River or another lake or stream, are regulated by the State of Michigan. Spring Lake Township has its own wetland guidance as well." },
        { h: "Dunes and shoreline", p: "Lake Michigan dune lots may be in a state Critical Dune Area, which needs a permit from the State of Michigan (EGLE) for a house, driveway, septic system or retaining wall. The state allows 30 days to confirm the application is complete and 60 days to decide." },
        { h: "Well and septic", p: "Lots without public utilities need well and septic permits from the Ottawa County Department of Public Health. Its vacant land evaluation tells you up front whether a lot can support them." },
        { h: "Soil erosion", p: "Earth work near water is permitted by the Ottawa County Water Resources Commissioner." },
        { h: "Schools", p: "Spring Lake Public Schools and Grand Haven Area Public Schools serve the area." },
        { h: "Living here", p: "Grand Haven State Park has a half mile of sandy Lake Michigan beach, with views of the pier and its two lighthouses." },
      ] },
      townPhotos: ["town-grand-haven"],
      gallery: ['springlake-front', 'springlake-dining', 'springlake-lockers', 'springlake-stairs', 'springlake-shower'] },
    { id: 'south-haven', name: 'South Haven', towns: ['South Haven'],
      townPhotos: ["town-south-haven"],
      title: 'Custom homes in South Haven, Michigan', lead: 'Custom homes, additions and remodels in South Haven', photo: 'southhaven-front',
      body: 'Spaces Designer Homes designs and builds custom homes, additions and remodels in South Haven. One team designs, prices and builds your home, and the same people stay with you from the first conversation to the keys.',
      homes: [{ project: 'south-haven-living', text: 'A two-story home with a wraparound porch on a wide lawn, a vaulted living room with a loft overlook, a fireplace and a kitchen island with blue stools.', lot: "This home is in Casco Township, just north of South Haven, on public water and sewer. A nearby drain meant a soil erosion permit, even though the lot is not on Lake Michigan.",
        video: 'https://youtu.be/uQq0VcGX6_I' }],
      local: { title: "Building in South Haven: what to know", items: [
        { h: "Permits", p: "In the City of South Haven, a zoning compliance permit comes first, then the building permit from the city's Building Services Department. Electrical permits go through Michigan Township Services, and mechanical and plumbing permits through the State of Michigan. A typical permit takes about 30 days, and lakeshore, dune and wetland lots take longer." },
        { h: "Water, sewer and power", p: "For a new home in the city, the Department of Public Works sets up water, sewer and electric connections. The city asks you to call DPW before you apply for the building permit." },
        { h: "North of the city", p: "Casco Township, in Allegan County, uses Michigan Township Services for zoning, inspections and permits. Wells and septic systems there go through the Allegan County Health Department." },
        { h: "South and east of the city", p: "Rural lots in Van Buren County need a well and septic system, permitted by the Van Buren/Cass District Health Department. Driveways need a Van Buren County Road Commission permit, and soil erosion permits come from the Van Buren County Drain Commissioner." },
        { h: "Lake Michigan, dunes and wetlands", p: "Critical Dune Area, High Risk Erosion Area, Lake Michigan, wetland and floodplain permits all come from the State of Michigan (EGLE). In a High Risk Erosion Area, a new home must sit back far enough for 30 or 60 years of projected erosion." },
        { h: "Zoning", p: "The city's zoning ordinance sets minimum lot size, setbacks, lot coverage and height. We check it with you before you buy." },
        { h: "Living here", p: "Van Buren State Park, minutes from South Haven, has about a mile of Lake Michigan beach backed by tall dunes." },
      ] },
      gallery: ['southhaven-front', 'southhaven-wide', 'southhaven-loft', 'southhaven-kitchen', 'southhaven-overlook', 'southhaven-bath'] },
    { id: 'lowell', name: 'Lowell', towns: ['Lowell'],
      title: 'Custom homes in Lowell, Michigan', lead: 'Custom homes, additions and remodels in Lowell', photo: 'lowell-front',
      body: 'Spaces Designer Homes designs and builds custom homes, additions and remodels in Lowell. One team designs, prices and builds your home, and the same people stay with you from the first conversation to the keys.',
      homes: [{ project: 'lowell-contemporary', text: 'A modern home with a light-filled entry hall, a living room with a gas fireplace, a white kitchen island with stools and a range hood, a primary bedroom suite and a covered screened porch.', lot: "This home sits in Vergennes Township, just outside Lowell, on its own well and septic. The lot backs to the Flat River, so we pulled a soil erosion permit and regraded the slope to make the backyard easy to walk.",
        video: 'https://youtu.be/0Ok8Pn3Vh8I', videoLabel: 'Watch the video tour on YouTube' }],
      local: { title: "Building in Lowell: what to know", items: [
        { h: "Permits", p: "Inside the City of Lowell, building permits go through the city's contracted inspectors, Professional Code Inspections. In Lowell Township and Vergennes Township, permits come from Cascade Inspections. A typical permit takes about 30 days." },
        { h: "Water and sewer", p: "City water serves the City of Lowell and the northwest part of Lowell Township. Outside that area, plan on a private well and septic system, permitted by the Kent County Health Department." },
        { h: "Before you buy a lot", p: "The Kent County Health Department offers a site evaluation that tells you whether a lot can support a well and septic system. Permits and evaluations are good for 2 years." },
        { h: "Rivers, wetlands and soil", p: "In Lowell Township, a septic drain field must sit at least 100 feet from any lake, stream or river. Wetlands within 500 feet of a river or stream are regulated by the State of Michigan (EGLE), and any earth change near water needs a soil erosion permit from the Kent County Road Commission." },
        { h: "Zoning", p: "Lot size and setbacks depend on the zoning district. In Vergennes Township, the minimum is 1 acre in the R-1 district and 3 acres in the rural agricultural district, and 10,000 square feet in the lake residential district where sewer is available. We check the zoning before you buy." },
        { h: "Living here", p: "The Fallasburg Covered Bridge, near Lowell, is listed on the National Register of Historic Places." },
      ] },
      townPhotos: ["town-lowell-summer", "town-lowell-fall"],
      gallery: ['lowell-front', 'lowell-living', 'lowell-kitchen2', 'lowell-hall', 'lowell-bed', 'lowell-porch'] },
    { id: 'muskegon', name: 'Muskegon', towns: ['Muskegon', 'Norton Shores'],
      title: 'Custom homes in Muskegon, Michigan', lead: 'Custom lake homes, additions and remodels in Muskegon', photo: 'muskegon-front',
      body: 'Spaces Designer Homes designs and builds custom homes, additions and remodels in Muskegon and Norton Shores. One team designs, prices and builds your home, and the same people stay with you from the first conversation to the keys.',
      homes: [{ project: 'muskegon-dune', text: 'A modern home on a dune lot overlooking Muskegon Lake, with a lake-view deck, a living room with tall lake-view windows and a kitchen with open shelves.', lot: "This home sits on top of a dune, yet the lot falls outside the state's Critical Dune Area, so no state dune permit was needed. The City of Muskegon walked us through its permits quickly." }],
      local: { title: "Building in Muskegon: what to know", items: [
        { h: "Permits", p: "In the City of Muskegon, building permits and inspections are handled by SAFEbuilt for the city. In Norton Shores, the city's Building Division issues permits, and a home plan review takes at least 2 weeks. Lakeshore and dune lots take longer." },
        { h: "Dune lots", p: "Parts of the City of Muskegon are in a state-designated Critical Dune Area. Building a house, a driveway, a septic system or a retaining wall there needs a permit from the State of Michigan (EGLE). The state allows 30 days to confirm an application is complete, then 60 days to decide, or 90 days if there is a public hearing." },
        { h: "Lake Michigan shoreline", p: "Some Great Lakes shoreline is a High Risk Erosion Area, where a new home must sit back far enough for 30 or 60 years of projected erosion, and any construction on the lot needs a state permit." },
        { h: "Wetlands", p: "Wetlands within 1,000 feet of Lake Michigan, or within 500 feet of an inland lake or stream, are regulated by the state." },
        { h: "Well and septic", p: "Where there is no city water and sewer, Muskegon County Environmental Health permits wells and septic systems. Its vacant land evaluation tells you, before you build, whether the soil can support them." },
        { h: "Schools", p: "The area is served by several districts, including Muskegon, Mona Shores, North Muskegon, Reeths-Puffer, Orchard View and Fruitport. We check the district for any lot you are looking at." },
        { h: "Living here", p: "The City of Muskegon owns 2.5 miles of Lake Michigan beach, with Pere Marquette Park at the north end." },
      ] },
      townPhotos: ["town-muskegon"],
      gallery: ['muskegon-front', 'muskegon-deck', 'muskegon-living', 'muskegon-kitchen'] },
    { id: 'lake-allegan', name: 'Lake Allegan', towns: ['Lake Allegan'],
      title: 'Custom homes on Lake Allegan', lead: 'Custom homes, additions and remodels on Lake Allegan', photo: 'farm-front',
      body: 'Spaces Designer Homes designs and builds custom homes, additions and remodels on Lake Allegan. One team designs, prices and builds your home, and the same people stay with you from the first conversation to the keys.',
      homes: [{ project: 'modern-farmhouse', text: 'A white modern farmhouse with a vaulted living room, beams and a fireplace, a white oak kitchen island with gold pendants, white oak mudroom lockers, a primary bath and a lower-level family room.', lot: "This home is on Lake Allegan, on well and septic. We used the lot's natural slope for a walkout lower level, and the permit stayed simple." }],
      local: { title: "Building on Lake Allegan: what to know", items: [
        { h: "The lake", p: "Lake Allegan is about 1,600 acres on the Kalamazoo River, just outside the City of Allegan. Consumers Energy's Calkins Bridge Dam holds the water level steady." },
        { h: "Permits", p: "Lake Allegan is in Valley Township, and nearby lots can fall in a neighboring township such as Allegan Township. Each township issues its own building permits, so we start with the township your lot is in." },
        { h: "Well and septic", p: "Lots without city water and sewer need a private well and septic system, permitted by the Allegan County Health Department. Its site evaluation looks at the soil, the seasonal high water table, the lot size and the slope, and it can evaluate raw land before you buy." },
        { h: "Shoreline and wetlands", p: "Wetlands within 500 feet of an inland lake or stream are regulated by the State of Michigan, and work at the water's edge, such as a seawall, can need a state permit too." },
        { h: "Zoning", p: "Lot size and setbacks depend on the township's zoning district. We check it before you buy." },
      ] },
      gallery: ['farm-front', 'farm-living', 'farm-kitchen', 'farm-mudroom', 'farm-bath', 'farm-lower'] },
  ],
  /* The same plain facts on every town page, all confirmed on the rest of the site. */
  areaFacts: {
    title: 'Before you build',
    items: [
      'A nicely appointed 3,000 sq ft custom home in West Michigan runs about $750,000 all-in, plus your lot',
      'No per-square-foot pricing and no minimum budget',
      '6 to 8 months from groundbreaking to move-in',
      'Design selections included, at our Design Studio in Grand Rapids',
      '12-month warranty plus the Keyholder Program',
    ],
  },
  /* Names and titles from Tim Lamson (2026-10-26). Alphabetical by last name for now. */
  team: [
    { id: 'tracy', name: 'Tracy Anderson', role: 'Founder / Owner', photo: '', line: 'Building homes since 2010 and leading Spaces since 2017, Tracy is involved in each project all the way through the final walkthrough.', bio: 'Tracy has been building homes since 2010 and started Spaces in 2017. Tracy stays personally involved in every home, from the first design meeting to the final walkthrough.', email: 'info@spacesdesignerhomes.com' },
    { id: 'beth', name: 'Beth Buskard', role: 'Design Consultant', photo: '', line: 'Beth walks you through every finish in the Design Studio.', bio: 'Beth helps homeowners choose every finish in the Design Studio. Clients call her “so incredibly helpful and inspiring.”', email: 'info@spacesdesignerhomes.com' },
    { id: 'bill', name: 'Bill Jarman', role: 'Construction Superintendent', photo: '', line: 'Bill keeps your build on schedule and on budget, and makes sure the work behind the walls is done right.', bio: 'Bill keeps builds on schedule and on budget, and makes sure the work behind the walls is done right.', email: 'info@spacesdesignerhomes.com' },
    { id: 'tim', name: 'Tim Lamson', role: 'Sales & Marketing', photo: 'assets/img/team/tim-lamson.jpg', photoSm: 'assets/img/team/sm/tim-lamson.jpg', line: 'Tim leads sales and marketing for Spaces Designer Homes and is glad to answer your initial questions about building with us. He also helps with where your house sits on the property and goes through the plans with you, so you get a clear quote.', bio: 'Tim leads sales and marketing for Spaces Designer Homes and is glad to answer your initial questions about building with us. He also helps with where your house sits on the property and goes through the plans with you, so you get a clear quote.', email: 'info@spacesdesignerhomes.com' },
    { id: 'doug', name: 'Doug Wickens', role: 'Project Developer', photo: '', line: 'Doug works out where your house sits on the property and works through the plans with you, so you get a clear quote.', bio: 'Doug helps you put your project together: where the house sits on your property, and working through the blueprint and design. He gets everything ready so we can give you a clear quote.', email: 'info@spacesdesignerhomes.com' },
    { id: 'victoria', name: 'Victoria Willis', role: 'Permits & Inspections', photo: '', line: 'Victoria handles permits and inspections so your build keeps moving.', bio: 'Victoria handles permits and inspections, so the paperwork is right and your build keeps moving.', email: 'info@spacesdesignerhomes.com' },
  ],
  faq: [
    { q: 'How much does a custom home cost in West Michigan?', a: 'A nicely appointed 3,000 square foot custom home typically runs around $750,000 all-in, plus whatever lot you ultimately select. That covers design, site costs and finishes. We give you a clear picture of where your budget goes before you commit to anything.' },
    { q: 'How long does it take to build?', a: 'Construction takes about 6 to 8 months from groundbreaking to move-in for a fully custom home in West Michigan. Design and selections add time up front, depending on how quickly decisions come together.' },
    { q: 'Do you charge by the square foot?', a: 'No. A resale home can be priced by the square foot because everything in it is already built and chosen. A new custom home is not, until you make your selections, so a per-square-foot number would only be a guess. We quote each home on what your family needs and break it down in plain numbers.' },
    { q: 'Do you do additions and remodels too?', a: 'Yes. Kitchens, baths, additions and whole-home renovations, at all price points. There is no minimum budget. Every addition and remodel is quoted on its own, because cost depends on the size, structure and finishes, and you get clear numbers before we start. We have even built a standalone pool house.' },
    { q: 'Is design included in the price?', a: 'Yes. Design selections are included in the build price. Your Design Consultant walks you through every finish at our Grand Rapids Design Studio.' },
    { q: 'What warranty comes with a Spaces home?', a: 'Every new Spaces home comes with a 12-month warranty. After that, our Keyholder Program keeps us in touch for as long as you own the home.' },
    { q: 'Where in West Michigan do you build?', a: 'All over West Michigan, from Grand Rapids to the lakeshore. Past homes include Grand Rapids, Holland, Lowell, Spring Lake, Muskegon, South Haven and Fennville.' },
    { q: 'How many homes do you build a year?', a: 'About 8 to 10 homes a year across West Michigan, plus additions and remodels. Spaces has been building since 2017, led by a builder working since 2010.' },
    { q: 'Are you insured and accredited?', a: 'Yes. Spaces is a licensed builder (license #2102218546), fully insured, a BBB Accredited member and a member of the Home Builders Association. We were named a 2026 BBB Torch Award for Ethics winner by BBB of Michigan (Category II: 4–15 Employees).' },
    { q: 'How long do permits take?', a: 'A typical permit takes about 30 days. Lakefront, dune and wetland lots can take longer and cost more, because they involve protected areas.' },
    { q: 'How many design and selection meetings are there?', a: 'Usually two to three. Exterior selections start after the contract is signed, and two interior selection meetings usually happen after groundbreaking.' },
    { q: 'When should I talk to a lender?', a: 'Before design starts, so you know how much you can qualify for.' },
    { q: 'Do you charge to look at a lot before I buy it?', a: 'No. We will look at a lot with you before you buy it, at no charge.' },
    { q: 'What do a well and septic system add?', a: 'A well typically costs about $8,000 to $10,000. A regular, non-engineered septic system typically costs about $12,000 to $15,000.' },
    { q: 'Does a walkout lot cost more?', a: 'It can. A walkout may mean less digging, but the walkout wall is framing, siding, doors and windows instead of a poured concrete wall, and those materials drive the price.' },
    { q: 'Can I buy just the design or blueprints?', a: 'Yes. Design-only blueprints are priced per project, based on size and complexity, and include two revisions. Extra revisions are billed at the draftsman\'s hourly rate.' },
    { q: 'What do remodels cost?', a: 'Every job is quoted on its own, because no two homes or wish lists are alike. You get clear numbers before we start, and you approve every choice and its price before we order it. There is no minimum budget, and we remodel at all price points.' },
    { q: 'What planning mistake do families make most?', a: 'Not spending enough time with the plans and picturing how they will actually live in the home. That can lead to disappointment with how the home flows.' },
    { q: 'Can I visit the job site?', a: 'Yes, and we encourage it. We ask that visits be scheduled with our construction team for safety.' },
    { q: 'What happens after I move in?', a: 'Our Keyholder Program: seasonal check-ins, a one-year walkthrough we schedule for you, and a direct line to the people who built your home for as long as you own it.' },
  ],
  privacy: {
    title: 'Privacy policy',
    updated: 'Last updated December 9, 2026',
    intro: 'This page explains what Spaces Designer Homes LLC collects when you use this website, why we collect it, and the choices you have. We keep it short and plain on purpose.',
    sections: [
      { h: 'What you send us', p: ['When you use the contact form or sign up for Spaces University, we receive what you type: your name, email, phone number if you add one, the city or township of your property, the kind of project, your message, and how you heard about us if you tell us.',
        'We use it to answer you and to plan your project. It is saved in our secure business records, which only select people at Spaces can open, and we get an email about each message. We do not sell it, rent it or share it with advertisers. We keep it for as long as we need it to work with you, and we delete it when you ask.'] },
      { h: 'How you found us', p: ['When you press Send, the form also passes along a few facts about your visit so we can see what is working: the first page you landed on, the website or link that sent you, any campaign tag in that link, and how many pages you looked at. This is not tied to anything else about you.'] },
      { h: 'Visitor statistics (HubSpot)', p: ['We use HubSpot to see how the site is used and to keep track of people who contact us. HubSpot records which pages are viewed, how long people stay, the device and browser, roughly where visitors are (city level), and the website, link or QR code that brought them here. If you send us a message, HubSpot can connect it to your earlier visits so we know what you already looked at.',
        'HubSpot sets cookies and may collect your IP address. It handles that data under its own policy: legal.hubspot.com/privacy-policy. If a cookie notice appears, your choice there decides whether HubSpot may set its cookies. You can also block or clear cookies in your browser settings at any time, and the site still works.'] },
      { h: 'Cookies and storage', p: ['On its own, this website stores only one small thing in your browser: the time of your last message, so the form cannot send the same message twice by accident. HubSpot adds its own cookies, described above.'] },
      { h: 'Fonts, maps and videos', p: ['The site’s fonts load from Google Fonts. The Design Studio address links open Google Maps in a new tab. If a video from YouTube or Vimeo is added to a page, it loads that company’s player when the page opens.'] },
      { h: 'Your choices', p: ['You can ask to see, fix or delete what you sent us, or ask us to stop contacting you, by calling or emailing us at the details below. This site is for adults planning a home, and is not meant for children under 13.'] },
      { h: 'Changes', p: ['If we change how the site collects information, we will update this page and the date at the top.'] },
    ],
  },
  terms: {
    title: 'Terms of use',
    updated: 'Last updated December 7, 2026',
    intro: 'These terms cover your use of this website, run by Spaces Designer Homes LLC. By using the site you agree to them. They are short and plain on purpose.',
    sections: [
      { h: 'General information, not an offer', p: ['Everything on this site is general information to help you plan. Prices, budgets, timelines and features we mention are typical examples, not a quote, a promise or a contract. Every project is priced and scheduled in its own written agreement, and that agreement is what counts.'] },
      { h: 'Photos, plans and words', p: ['The photos, home designs, plans, videos, text and logos on this site belong to Spaces Designer Homes LLC or are used with permission. You are welcome to view them, share a link, and save a photo for your own home ideas. Please do not copy them for business use, or build from our plans, without our written OK.'] },
      { h: 'What you send us', p: ['When you use the contact form, please send true information that is yours to share. How we handle it is explained in our privacy policy.'] },
      { h: 'Links to other sites', p: ['Some pages link to other websites, such as Google Maps, Facebook, Instagram or a review site. We do not run those sites and are not responsible for what they show or how they handle your information.'] },
      { h: 'No guarantee about the site', p: ['We work to keep this site accurate and up to date, but it is provided as it is, and we cannot promise it will always be complete, current or free of errors. To the extent the law allows, Spaces Designer Homes LLC is not liable for losses that come from using the site or relying on it.'] },
      { h: 'Michigan law', p: ['These terms are governed by the laws of the State of Michigan.'] },
      { h: 'Changes', p: ['We may update these terms from time to time. When we do, we will change the date at the top of this page.'] },
    ],
  },
  posts: [
    { id: 'budgets-shift', topic: 'Cost & budget', title: 'Why custom home budgets shift, and how to keep yours steady', date: '2026-12-29', author: 'tracy', reviewer: 'tim', photo: 'studio-samples', excerpt: 'Why custom home budgets change, which decisions move the price most, and how to keep yours steady from first conversation to final price.', faq: [{ q: 'Why do custom home budgets change?', a: 'Most often because selections change after the budget is set. Share your real vision and your real budget up front, and the number holds.' }, { q: 'What moves the price of a custom home most?', a: 'Design and finishes, which go hand in hand. A quartz vanity, for example, is both.' }, { q: 'How does Spaces keep a budget steady?', a: 'Once a price is set, we find selections in that range, and you approve every choice and its price before we order it. The budget moves only when your plans change.' }, { q: 'What should I have ready before the first budget conversation?', a: 'A lender\'s preapproval, or a clear idea of where your finances stand.' }], body: 'Most custom home budgets shift for one reason: what you choose changes after the budget is set. Keep yours steady by showing us your real vision at the start, sharing your real budget, and deciding your must-haves before you sign.\n\nQuick facts. Design and finishes move the price most, and the two go hand in hand. Once a price is set, we find selections in that range. Your budget moves only when your plans do. Come to the first budget meeting with a lender\'s preapproval, or a clear picture of your finances. Design selections are included in the build price.\n\nWhy budgets shift. "More times than not, the client comes in saying, \'We want just the basics, nothing fancy,\'" says Tracy Anderson, who founded Spaces in 2017. "And then, once they start making the selections, everything changes." That\'s natural. Your vision sharpens once you see real samples. The fix is to show us that vision early. Bring the photos you love, tell us which rooms matter most, and be honest about the finishes you picture, even the ones that cost more. We\'d rather price the home you want than the one you think you should ask for.\n\nPlans also change after the contract is signed. A weekend cottage becomes a year-round home, or a feature you cut comes back in. We can price every change, and each one moves the number.\n\nWhich decisions move the price most. Design and finishes, and they\'re hard to separate. A vanity built entirely of quartz is a design choice and a finish choice at once. So are counters that run up the backsplash. That\'s why we price finishes with you during design, not after.\n\nHow we keep your budget steady. "We are excellent at shopping and finding things that are within the client\'s budget," Tracy says. "Every single time we put a price to something, we can find you selections in that price range." You approve every choice and its price before we order it.\n\nWhat to have ready before the first budget conversation. A lender\'s preapproval, or a good idea of where your finances stand. Talk to a lender before design starts.\n\nWhat on-budget families do. They know what they want from the start. They know the products, they know how they live, and they have a vision for the home from the very beginning. "It made selections easy," Tracy says. "They stayed in budget."\n\nReal numbers before you commit. We put a price on your home, and on every choice in it, before you sign anything.\n\nWhy families choose Spaces: 2026 BBB Torch Award for Ethics winner, named by BBB of Michigan (Category II: 4–15 Employees). BBB Accredited and a member of the Home Builders Association. Building in West Michigan since 2017.' },
    { id: 'what-is-design-build', topic: 'Building process', title: 'What is design build, and how does it work in Grand Rapids and West Michigan?', date: '2026-12-22', author: 'tracy', reviewer: 'tim', photo: 'springlake-front', excerpt: 'What design-build means, how it differs from drawing plans first and getting bids, how pricing works during design and who you work with at each step.', faq: [{ q: 'What is design-build?', a: 'One team designs your home and builds it, under one agreement, with your budget in mind from the first sketch.' }, { q: 'How is design-build different from drawing plans first and getting bids?', a: 'In the traditional route, plans are drawn before anyone prices them, so they can come back costing more than you can spend. With design-build, the team that prices and builds your home helps draw it, so the plan fits your budget.' }, { q: 'How does pricing work during design?', a: 'You share your budget at the start. We learn what matters most to you, fit as much of your wish list as your budget allows, then price the finished blueprint.' }, { q: 'Can you build from plans I already have?', a: 'Yes. We\'ll price your plans and go from there, and if you want our advice on the layout, we\'ll give it.' }], body: 'Design-build means one team designs your home and builds it. At Spaces, the same team works with you from the first sketch to the day you move in, under one agreement, with your budget in mind the whole time.\n\nQuick facts. One team designs, prices and builds your home. One agreement covers design and construction. Your budget guides the drawing from the first sketch. A Project Developer stays with you until you sign, then a Project Manager and our Design Consultant step in. Design selections are included. Already have plans? We\'ll price them.\n\nWhat design-build means. "Design-build is a turnkey building process," says Tracy Anderson, who founded Spaces in 2017. "We\'re with you from the moment the pen touches the paper all the way to you moving into your home." We sketch your ideas with you, work with our draftsman on the blueprint, then build what we drew.\n\nHow it\'s different from the traditional route. In the traditional route, you pay to have plans drawn first, then send them out for bids. The person drawing them isn\'t pricing them, so the plans can come back costing more than you can spend. "More times than not, we\'ve had clients come in with a blueprint they can\'t afford to build," Tracy says. With design-build, we keep your budget in mind while we draw, so the plan fits what you can spend before you\'ve paid for one you can\'t use.\n\nMore than one set of eyes. Our team reviews your plan while it\'s being drawn and adds feedback along the way: sight lines, how the rooms flow, how you\'ll live there day to day, and whether each room is the size you picture. "A lot of times clients are looking at something, thinking in their mind it\'s a lot bigger or a lot smaller than it actually is," Tracy says. Each person on the team brings a different skill, so the plan comes out more cohesive than one person could make it alone.\n\nHow pricing works while the design takes shape. You share your budget with us at the start. Few homes fit every item on a wish list, so we learn what matters most to you and fit as much of your list into the home as your budget allows. Once the blueprint is finished, or close to it, the whole team reviews it and we price it.\n\nWho you work with at each step. First, a Project Developer walks your property with you, reviews a blueprint you bring or starts a new one with you, and stays with you until you sign a contract. After you sign, a Project Manager gets the project ready for construction, and our Design Consultant starts your selections, beginning with the exterior: windows, siding and roofing. Our office starts the permits. A typical permit takes about 30 days. By the time it\'s ready, the Project Manager has the site cleared and staked, and you have your list of selections to make. Then construction starts, and the same team stays with you through move-in.\n\nAlready have plans? We\'ll price your plans and go from there. If you\'d like our advice on the layout, ask, and we\'ll give it to you straight.\n\nWhy we built Spaces this way. A custom home comes with hundreds of details. When they\'re left to the homeowner, it\'s overwhelming. Tracy built Spaces around a team that guides you through every one of them, so you never sort them out alone.\n\nWhy families choose Spaces: 2026 BBB Torch Award for Ethics winner, named by BBB of Michigan (Category II: 4–15 Employees). BBB Accredited and a member of the Home Builders Association. Building in West Michigan since 2017.' },
    { id: 'buildable-lots', topic: 'Land & lots', title: 'How to tell if a lot is buildable in West Michigan', date: '2026-12-15', author: 'tracy', reviewer: 'tim', photo: 'mi-dunes', excerpt: 'What we check before you buy a lot: the survey, slope, wetlands, utilities, well and septic, and the tests to get before you close.', faq: [{ q: 'Can you look at a lot before I buy it?', a: 'Yes. We walk a lot with you before you buy it, at no charge, and tell you what it means for your design and your budget.' }, { q: 'How much do a well and septic system cost in West Michigan?', a: 'A well typically costs about $8,000 to $10,000. A traditional septic system runs about $12,000 to $15,000, and an engineered system costs more.' }, { q: 'Do I have to connect to city water and sewer?', a: 'Yes, if they are available to your lot. The city decides whether they are available.' }, { q: 'What is a perc test?', a: 'A soil test on vacant land that shows whether the ground can handle a septic system. Get one before you close.' }], body: 'A lot is buildable when the survey shows room for the home you want, the soil and slope can take a foundation and a septic system if you need one, no wetlands sit where you plan to build, and utilities can reach it at a cost that fits your budget. We check all of that with you before you buy, at no charge.\n\nQuick facts. Start with the survey: the lot\'s width, depth and building envelope. Slope decides whether a walkout or daylight lower level is possible. Wetlands can turn up where you\'d least expect them, and the state regulates them. If city water and sewer are available, you have to connect to them. A well typically costs about $8,000 to $10,000. A traditional septic system runs about $12,000 to $15,000, and an engineered system costs more.\n\nWhat we check first. Before we walk a lot, we read the survey. \"I would first look at the survey before walking it to see the width, depth and what the building envelope would be, if it would be sufficient for what the clients are thinking about building,\" says Tracy Anderson, who founded Spaces in 2017. On the walk itself we look for slope, which tells us whether the lot allows a daylight or walkout lower level. We look for signs of wetlands. In a neighborhood, we look at where the neighbors set their homes, so yours lines up with them. That placement sets the length of your driveway, and the driveway\'s cost. Last come utilities. If city water and sewer are available, are they on your side of the street, or do they have to cross under it?\n\nThe surprises we see most. The two most common surprises on West Michigan lots are soil that won\'t support a septic system and wetlands where nobody expected them. Michigan\'s Department of Environment, Great Lakes, and Energy (EGLE) regulates wetlands and dunes, and building in a regulated wetland needs a permit. Cattails are a common sign. We cross-check every lot against EGLE\'s Wetlands Map Viewer on michigan.gov. EGLE says the map shows only potential and approximate wetland locations, and only an on-site evaluation settles it, so we treat it as a first look.\n\nCity water, or a well? If city water and sewer are available, you have to tap in. The city decides whether it\'s available. On a lot we\'re working on in Holland right now, city water ends farther down the cul-de-sac. The city would have to extend the line to reach the property, and if it chooses not to, the owner can drill a well instead.\n\nTests to get before you close. For vacant land, get a perc test. It shows whether the soil can handle a septic system. If the property already has a well and septic, get a well and septic inspection. A sanitarian confirms the septic was pumped within the last two years, checks the drain field and tests the well\'s water quality. In West Michigan the purchase agreement says whether the buyer or the seller pays, and whoever pays orders it.\n\nDoes a walkout lot cost more? It can. A walkout can mean less digging, but the walkout wall is framing, siding, doors and windows instead of a poured concrete wall, and those materials are what drive the price.\n\nWhat to ask before you make an offer. Is there a survey? Has a perc test been done? Then read every rule before you make an offer, especially if there is an HOA. Read those twice.\n\nWe\'ll walk it with you. Every lot is different, and so is every build. That\'s why we walk a lot with you before you buy it, and we tell you what it means for your design and your budget.\n\nWhy families choose Spaces: 2026 BBB Torch Award for Ethics winner, named by BBB of Michigan (Category II: 4–15 Employees). BBB Accredited and a member of the Home Builders Association. Building in West Michigan since 2017.' },
    { id: 'planning-guide', topic: 'Planning', title: 'Planning a custom home in West Michigan: budget, land, design and the build', date: '2026-12-02', photo: 'farm-front', excerpt: 'What a custom home costs, how to pick a lot, how design works and how long the build takes, answered by our team.', body: 'Thinking about building in Grand Rapids or on the Lakeshore? These are the questions West Michigan families ask us most before they talk to a builder, answered by our team.\n\nBudget. A nicely appointed 3,000 square foot custom home in West Michigan runs about $750,000 all-in, plus whatever lot you ultimately select. That covers design, site work and finishes. We do not price by the square foot. We quote each home on what your family needs, and design selections are included in the build price. There is no minimum budget. We have even built a standalone pool house.\n\nTalk to a lender first. Before design starts, talk to a lender so you know how much you can qualify for.\n\nSite costs to plan for. A well typically costs about $8,000 to $10,000, and a regular, non-engineered septic system about $12,000 to $15,000. A walkout lot can cost more. It may mean less digging, but the walkout wall is framing, siding, doors and windows instead of a poured concrete wall, and those materials drive the price.\n\nChoosing a lot. We build all over West Michigan, from Grand Rapids to the lakeshore, including Holland, Saugatuck, Lowell, Spring Lake, Muskegon, South Haven and Fennville. We will look at a lot with you before you buy it, at no charge. Permits for lakefront, dune and wetland lots can be harder and cost more, because they involve protected areas.\n\nPermits. A typical permit takes about 30 days. Victoria Willis, who handles our permits and inspections, keeps the paperwork right so your build keeps moving.\n\nDesign. Doug Wickens, our Project Developer, helps you put the project together: where the house sits on your property, and working through the blueprint and design. He gets everything ready so we can give you a clear quote. If you only want plans, design-only blueprints are priced per project based on size and complexity, with two revisions included.\n\nSelections. Plan on two to three selection appointments. Exterior selections start after the contract is signed, and two interior selection meetings usually happen after groundbreaking, at our Grand Rapids Design Studio.\n\nThe mistake we see most. Not spending enough time with the plans and picturing how you will actually live in the home. That is what leads to disappointment with the flow later.\n\nThe build. Construction takes about 6 to 8 months from groundbreaking to move-in for a fully custom home, plus time up front for design and selections. Extra large homes take longer.\n\nAfter move-in. Every new Spaces home comes with a 12-month warranty. Our Keyholder Program adds seasonal check-ins, a one-year walkthrough and a direct line to the people who built your home, for as long as you own it.\n\nWho we are. Spaces has built in West Michigan since 2017, led by a builder working since 2010, about 8 to 10 homes a year plus additions and remodels. We are licensed, fully insured, a BBB Accredited member and a member of the Home Builders Association, and named a 2026 BBB Torch Award for Ethics winner by BBB of Michigan (Category II: 4–15 Employees).', faq: [{ q: 'What planning mistake do families make most?', a: 'Not spending enough time with the plans and picturing how they will actually live in the home. That can lead to disappointment with how the home flows.' }, { q: 'Do you charge to look at a lot before I buy it?', a: 'No. We will look at a lot with you before you buy it, at no charge.' }, { q: 'How long do permits take?', a: 'A typical permit takes about 30 days. Lakefront, dune and wetland lots can take longer and cost more, because they involve protected areas.' }] },
    { id: 'what-does-it-cost', topic: 'Cost & budget', title: 'What does a custom home really cost in West Michigan?', date: '2026-10-14', photo: 'lowell-kitchen', excerpt: 'The honest number, and the three things that move it most.', body: 'A nicely appointed 3,000 square foot custom home in West Michigan typically runs around $750,000 all-in, plus whatever lot you ultimately select. Anyone who gives you a hard number before they understand your vision, your lot and your finishes is guessing.\n\nThree things drive the price, roughly in this order: your finishes and selections, your lot and the site work it needs, and how complex the design is. The same 3,000 square feet can swing six figures depending on what goes into it.\n\nThat is why we put real numbers on each of these before you commit. The price you approve should reflect decisions you made, not assumptions someone buried.', faq: [{ q: 'Do you charge by the square foot?', a: 'No. A resale home can be priced by the square foot because everything in it is already built and chosen. A new custom home is not, until you make your selections, so a per-square-foot number would only be a guess. We quote each home on what your family needs and break it down in plain numbers.' }, { q: 'Is design included in the price?', a: 'Yes. Design selections are included in the build price. Your Design Consultant walks you through every finish at our Grand Rapids Design Studio.' }, { q: 'Does a walkout lot cost more?', a: 'It can. A walkout may mean less digging, but the walkout wall is framing, siding, doors and windows instead of a poured concrete wall, and those materials drive the price.' }, { q: 'What do a well and septic system add?', a: 'A well typically costs about $8,000 to $10,000. A regular, non-engineered septic system typically costs about $12,000 to $15,000.' }, { q: 'When should I talk to a lender?', a: 'Before design starts, so you know how much you can qualify for.' }] },
    { id: 'behind-the-walls', topic: 'Quality & craft', title: 'What is behind the walls matters most', date: '2026-09-30', photo: 'springlake-stairs', excerpt: 'Why framing, waterproofing and mechanicals get the same care as the kitchen.', body: 'A home has hundreds of details nobody will ever photograph. Framing. Waterproofing. Mechanicals. These are the places where builders quietly cut corners to save money, and where problems show up two years later.\n\nWe treat that hidden work exactly like the work you can see. You should never have to wonder what is behind your walls.', faq: [{ q: 'What warranty comes with a Spaces home?', a: 'Every new Spaces home comes with a 12-month warranty. After that, our Keyholder Program keeps us in touch for as long as you own the home.' }, { q: 'Can I visit the job site?', a: 'Yes, and we encourage it. We ask that visits be scheduled with our construction team for safety.' }] },
    { id: 'five-steps', topic: 'Building process', title: 'Our five steps, from first idea to keys', date: '2026-09-12', photo: 'farm-living', excerpt: 'Vision, Plan & Budget, Guided Selections, Construction and Keyholder.', body: 'Every Spaces home follows the same five steps: Vision, Plan & Budget, Guided Selections, Construction and Keyholder.\n\nYou are never handed off to a stranger. The same team guides you through all of it, so by the time we break ground you already know what your home will look like, feel like and cost. Construction is almost the easy part.', faq: [{ q: 'How long does it take to build?', a: 'Construction takes about 6 to 8 months from groundbreaking to move-in for a fully custom home in West Michigan. Design and selections add time up front, depending on how quickly decisions come together.' }, { q: 'How many design and selection meetings are there?', a: 'Usually two to three. Exterior selections start after the contract is signed, and two interior selection meetings usually happen after groundbreaking.' }, { q: 'Can I visit the job site?', a: 'Yes, and we encourage it. We ask that visits be scheduled with our construction team for safety.' }, { q: 'What happens after I move in?', a: 'Our Keyholder Program: seasonal check-ins, a one-year walkthrough we schedule for you, and a direct line to the people who built your home for as long as you own it.' }] },
  ],
};

const deepCopy = o => JSON.parse(JSON.stringify(o));
