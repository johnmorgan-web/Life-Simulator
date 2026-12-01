const housingModels = [
  { 
    id: 'storage_unit', 
    name: 'Storage Unit', 
    price: 2000, 
    size: 'tiny', 
    rooms: 1, 
    baseUpgrade: 500,
    visual: `
    ┌───────┐
    │░░░░░░░│
    │░░░░░░░│
    │░░░░░░░│
    └───────┘` 
  },
  { 
    id: 'rv', 
    name: 'RV', 
    price: 15000, 
    size: 'tiny-small', 
    rooms: 1, 
    baseUpgrade: 2000,
    visual: `
    ┌────────────┐
    │  ⌛        │
    │  ══════════│
    │  🚐        │
    └────────────┘` 
  },
  { 
    id: 'studio', 
    name: 'Studio Apartment', 
    price: 25000, 
    size: 'small', 
    rooms: 1, 
    baseUpgrade: 5000,
    visual: `
    ┌─────┐
    │ ⌛  │
    │ ══  │
    └─────┘` 
  },
  { 
    id: 'townhouse', 
    name: 'Townhouse', 
    price: 55000, 
    size: 'small-medium', 
    rooms: 2, 
    baseUpgrade: 10000,
    visual: `
    ┌────────┐
    │ ⌛  ⌛  │
    │ ══  ══ │
    │ ⌛  ⌛  │
    └────────┘` 
  },
  { 
    id: 'family', 
    name: 'Single-Family Home', 
    price: 85000, 
    size: 'medium', 
    rooms: 3, 
    baseUpgrade: 15000,
    visual: `
    ┌──────────┐
    │ ⌛  ⌛    │
    │ ══  ══   │
    │ ⌛  ⌛    │
    └──────────┘` 
  },
  { 
    id: 'condo', 
    name: 'Luxury Condo', 
    price: 175000, 
    size: 'medium-large', 
    rooms: 4, 
    baseUpgrade: 25000,
    visual: `
    ┌──────────────┐
    │ ⌛  ⌛  ⌛    │
    │ ══  ══  ══   │
    │ ⌛  ⌛  ⌛    │
    └──────────────┘` 
  },
  { 
    id: 'mansion', 
    name: 'Estate Mansion', 
    price: 350000, 
    size: 'large', 
    rooms: 8, 
    baseUpgrade: 50000,
    visual: `
    ┌──────────────────┐
    │  ⌛   ⌛   ⌛   ⌛  │
    │  ══   ══   ══   ══  │
    │  ⌛   ⌛   ⌛   ⌛  │
    │  ══   ══   ══   ══  │
    └──────────────────┘` 
  }
]

export default housingModels
